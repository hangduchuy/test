import { AbstractService } from '@common/abstract.service';
import { OrderConstant } from '@common/constants';
import { EmailCategories } from '@common/constants/email.constant';
import { InvoiceType } from '@common/constants/invoice.constant';
import { NotificationSubType } from '@common/constants/notification.constant';
import { INVOICE } from '@common/constants/url.constant';
import { RoleType, StatusType } from '@common/constants/user.constant';
import { PageOptionsDto } from '@common/dto/PageOptionsDto';
import { getRangeOfDay } from '@common/utils/date.utils';
import AppointmentService from '@modules/appointment/appointment.service';
import InvoiceDetailService from '@modules/invoiceDetail/invoiceDetail.service';
import NotificationService from '@modules/notification/notification.service';
import PaymentEntity from '@modules/payment/payment.entity';
import PaymentService from '@modules/payment/payment.service';
import TransactionService from '@modules/transaction/transaction.service';
import { UserEntity } from '@modules/user/user.entity';
import { UserService } from '@modules/user/user.service';
import { BadRequestException, forwardRef, Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { SparkpostService } from '@shared/services/sparkpost.service';
import { validate } from 'class-validator';
import DataLoader from 'dataloader';
import omit from 'lodash/omit';
import { MyConfigService } from 'src/myConfigService/myConfig.service';
import { DeepPartial, FindConditions, FindManyOptions, FindOneOptions, In, Repository } from 'typeorm';

import InvoiceArgs from './dto/InvoiceArgs';
import InvoiceInput from './dto/InvoiceInput';
import InvoiceEntity from './invoice.entity';

@Injectable()
export default class InvoiceService extends AbstractService<InvoiceEntity> {
  constructor(
    @InjectRepository(InvoiceEntity)
    public readonly invoiceRepository: Repository<InvoiceEntity>,
    @Inject(forwardRef(() => AppointmentService))
    private readonly _appointmentService: AppointmentService,
    @Inject(forwardRef(() => PaymentService))
    private readonly _paymentService: PaymentService,
    private readonly _transactionService: TransactionService,
    private readonly _notificationService: NotificationService,
    private readonly _sparkpostService: SparkpostService,
    private readonly myConfigService: MyConfigService,
    @Inject(forwardRef(() => UserService))
    private readonly _userService: UserService,
    private readonly _invoiceDetailService: InvoiceDetailService,
  ) {
    super(invoiceRepository);
  }

  /**
   * Format: INV-{6 LAST TRANS ID}-0001
   * @param transactionId string
   * @param currentNoInvoice string
   * @returns string
   */
  generateInvoiceId(transactionId: string, currentNoInvoice: number): string {
    const nextNoInvoice = (currentNoInvoice + 1).toString();
    const no = `${'0000'.slice(0, 4 - nextNoInvoice.length)}${nextNoInvoice}`;
    return `INV-${transactionId.slice(transactionId.length - 6)}-${no}`;
  }

  /**
   * get summary price
   * @param invoice InvoiceEntity
   * @returns
   * paid
   * total
   * balance
   */
  async getSummaryPrice(invoice: InvoiceEntity): Promise<{
    paid: number;
    balance: number;
    total: number;
  }> {
    const paid = await this._paymentService.getTotalInvoiceAmount(invoice.id);
    const total = await this._invoiceDetailService.getTotalInvoiceFee(invoice.id);

    return {
      paid,
      total,
      balance: total - paid,
    };
  }

  /**
   * WARNING! leak memory input - invoice (temporary ignore)\
   * Assign summary price to invoice entity
   * @param invoice InvoiceEntity
   * @returns InvoiceEntity
   */
  async assignSummaryPrice(invoice: InvoiceEntity): Promise<InvoiceEntity> {
    const summary = await this.getSummaryPrice(invoice);
    invoice.balance = summary.balance;
    invoice.total = summary.total;
    invoice.paid = summary.paid;
    return invoice;
  }

  /**
   * WARNING! leak memory input - invoices (temporary ignore)\
   * Assign summary price to invoice entity
   * @param invoices InvoiceEntity[]
   * @returns InvoiceEntity[]
   */
  async assignManySummaryPrice(invoices: InvoiceEntity[]): Promise<InvoiceEntity[]> {
    return Promise.all(invoices.map((invoice) => this.assignSummaryPrice(invoice)));
  }

  /**
   * WARNING! leak memory input - invoice (temporary ignore)\
   * Assign number of appointment
   * @param invoice InvoiceEntity
   * @returns InvoiceEntity
   */
  async assignNumApps(invoice: InvoiceEntity): Promise<InvoiceEntity> {
    const apps = await this._appointmentService.appointmentRepository
      .createQueryBuilder('appointment')
      .innerJoinAndSelect('appointment.invoiceDetail', 'invoiceDetail', 'invoiceDetail.invoice = :invoiceId', {
        invoiceId: invoice.id,
      })
      .getMany();
    invoice.numAppointments = apps.length;
    return invoice;
  }

  /**
   * WARNING! leak memory input - invoices (temporary ignore)\
   * Assign number of appointment to invoice
   * @param invoices InvoiceEntity[]
   * @returns InvoiceEntity[]
   */
  async assignManyNumApps(invoices: InvoiceEntity[]): Promise<InvoiceEntity[]> {
    return Promise.all(invoices.map((invoice) => this.assignNumApps(invoice)));
  }

  public async create(doc: DeepPartial<InvoiceInput>): Promise<InvoiceEntity> {
    // validate input
    if (
      !doc.type ||
      (doc.type === InvoiceType.NOTARY && !doc.notary) ||
      (doc.type === InvoiceType.CLIENT && !doc.company) ||
      !doc.transaction ||
      !doc.appointmentDate
    ) {
      throw new BadRequestException('Invalid input');
    }

    // check generated invoices (range day)
    const dayRange = getRangeOfDay(new Date(doc.appointmentDate));
    let genedInvoice = await this.invoiceRepository
      .createQueryBuilder('invoice')
      .innerJoin('invoice.invoiceDetails', 'invoiceDetail')
      .innerJoin('invoiceDetail.appointment', 'appointment')
      .where('invoice.type = :invoiceType', { invoiceType: doc.type })
      .andWhere(`invoice.${doc.type === InvoiceType.NOTARY ? 'notary' : 'company'} = :targetId`, {
        targetId: doc.type === InvoiceType.NOTARY ? doc.notary : doc.company,
      })
      .andWhere('invoice.transaction = :transactionId', { transactionId: doc.transaction })
      .andWhere('appointment.date > :startTime', { startTime: dayRange.startTime })
      .andWhere('appointment.date < :endTime', { endTime: dayRange.endTime })
      .getOne();
    if (genedInvoice) {
      // if 1 invoice generated before
      genedInvoice = await this.assignSummaryPrice(genedInvoice);
      return genedInvoice;
    }

    // if one invoice gened before but never used by any invoice detail
    const genedInvoices = await this.find({
      type: doc.type,
      transaction: doc.transaction,
      notary: doc.notary || null,
      company: doc.company || null,
    } as any);
    for (const invoice of genedInvoices) {
      const invoiceDetails = await this._invoiceDetailService.find({ invoice: invoice.id });
      if (invoiceDetails.length === 0) {
        return invoice;
      }
    }

    // create new invoice
    const saveInvoice = this.invoiceRepository.create(doc);

    const errors = await validate(saveInvoice);
    if (errors.length) {
      throw new BadRequestException(JSON.stringify(errors[0].constraints));
    }

    // get generated invoice appointments
    const generatedInvoices = await this.find({ transaction: doc.transaction });

    // get invoice id format
    saveInvoice.invoiceId = this.generateInvoiceId(saveInvoice.transaction, generatedInvoices.length);

    // assign summary price
    let invoiceEntity = await this.invoiceRepository.save(saveInvoice as any);
    invoiceEntity = await this.assignSummaryPrice(invoiceEntity);

    // send notify
    // void this.sendNotifyManyCreatedInvoice(invoiceEntity);

    return invoiceEntity;
  }

  public async findWithPagination(
    filter: FindManyOptions<InvoiceEntity>,
    pageOptionsDto: PageOptionsDto,
    _query = '',
  ): Promise<[InvoiceEntity[], number]> {
    const { order, hasBalance, ...restFilter } = filter as unknown as InvoiceArgs;

    if (restFilter.target) {
      const foundNotary = await this._userService.findOne({
        id: restFilter.target,
        role: RoleType.NOTARY,
        status: StatusType.ACTIVE,
        isVerified: true,
      });
      if (foundNotary) {
        restFilter.notary = restFilter.target;
      } else {
        restFilter.company = restFilter.target;
      }
      delete (restFilter as any).target as any;
    }

    let [invoices, count] = await this.repository.findAndCount({
      order: omit(order, ['balance', 'total', 'paid', 'numAppointments']),
      where: restFilter,
      take: pageOptionsDto.take,
      skip: pageOptionsDto.skip,
    });
    invoices = await this.assignManySummaryPrice(invoices);
    invoices = await this.assignManyNumApps(invoices);
    // has balance filter
    if (typeof hasBalance === 'boolean') {
      invoices = invoices.filter((i) => (hasBalance ? i.balance !== 0 : i.balance === 0));
      count = invoices.length;
    }
    // sort summary price
    // balance
    if (order?.balance) {
      invoices.sort((a, b) => (order.balance === OrderConstant.ASC ? a.balance - b.balance : b.balance - a.balance));
    }
    // total
    if (order?.total) {
      invoices.sort((a, b) => (order.total === OrderConstant.ASC ? a.total - b.total : b.total - a.total));
    }
    // paid
    if (order?.paid) {
      invoices.sort((a, b) => (order.paid === OrderConstant.ASC ? a.paid - b.paid : b.paid - a.paid));
    }
    // sort number of appointments
    if (order?.numAppointments) {
      invoices.sort((a, b) =>
        order.numAppointments === OrderConstant.ASC
          ? a.numAppointments - b.numAppointments
          : b.numAppointments - a.numAppointments,
      );
    }
    return [invoices, count];
  }

  public async findOne(
    filter: FindConditions<InvoiceEntity>,
    options?: FindOneOptions<InvoiceEntity>,
  ): Promise<InvoiceEntity> {
    let invoice = await this.repository.findOne(JSON.parse(JSON.stringify(filter)), options);
    invoice = await this.assignSummaryPrice(invoice as any);
    return invoice;
  }

  /**
   * Auto gen invoice for all transaction
   */
  public async autoInvoice(): Promise<void> {
    // get all appointments (COMPLETED)
    const allApps = await this._appointmentService.appointmentRepository
      .createQueryBuilder('appointment')
      .where("appointment.status = 'COMPLETED'")
      .getMany();
    // get appointment client invoice generated
    const clientInvoicesGened = await this._appointmentService.appointmentRepository
      .createQueryBuilder('appointment')
      .innerJoin('appointment.invoiceDetail', 'invoiceDetail')
      .innerJoin('invoiceDetail.invoice', 'invoice', "invoice.type = 'CLIENT'")
      .where("appointment.status = 'COMPLETED'")
      .getMany();
    // get appointment notary invoice generated
    const notaryInvoicesGened = await this._appointmentService.appointmentRepository
      .createQueryBuilder('appointment')
      .innerJoin('appointment.invoiceDetail', 'invoiceDetail')
      .innerJoin('invoiceDetail.invoice', 'invoice', "invoice.type = 'NOTARY'")
      .where("appointment.status = 'COMPLETED'")
      .getMany();

    for (const app of allApps) {
      // CLIENT
      if (!clientInvoicesGened.some((appGened) => appGened.id === app.id)) {
        // only not generated before
        try {
          await this._appointmentService.createClientInvoiceDetail(app);
          // eslint-disable-next-line no-empty
        } catch (_err) {}
      }
      // NOTARY
      if (!notaryInvoicesGened.some((appGened) => appGened.id === app.id)) {
        // only not generated before
        try {
          await this._appointmentService.createNotaryInvoiceDetail(app);
          // eslint-disable-next-line no-empty
        } catch (_err) {}
      }
    }
  }

  /**
   * Send created invoice entity to each user
   * @param invoice InvoiceEntity
   * @param target UserEntity
   */
  sendNotifyCreatedInvoice(invoice: InvoiceEntity, target: UserEntity): void {
    // notify
    this._notificationService.create({
      title: 'Invoice created',
      subType: NotificationSubType.INVOICE_CREATED,
      link: `/invoices?new=true&id=${invoice.id}`,
      receiver: target.id,
      description: `An invoice has been created - ${invoice.invoiceId}`,
    });
    // email
    void this._sparkpostService.send(
      INVOICE.CREATED,
      target.email,
      {
        username: target.email || target.firstName,
        invoiceId: invoice.invoiceId,
        total: invoice.total,
        paid: invoice.paid,
        balance: invoice.balance,
        url: `${this.myConfigService.data.feUrl}/invoices?new=true&id=${invoice.id}`,
      },
      EmailCategories.INVOICE,
      target.emailDisable,
    );
  }

  /**
   * get targets from invoice and send notify
   * @param invoice InvoiceEntity
   */
  async sendNotifyManyCreatedInvoice(invoice: InvoiceEntity): Promise<void> {
    try {
      if (invoice.type === InvoiceType.NOTARY) {
        const notary = await this._userService.findById(invoice.notary as string);
        this.sendNotifyCreatedInvoice(invoice, notary);
      } else {
        const transaction = await this._transactionService.findById(invoice.transaction, { relations: ['assigners'] });

        const clients = await this._userService.find({
          id: In([transaction.createdBy, ...transaction.assigners.map((assigner) => assigner.id)] as string[]),
        });
        clients.forEach((client) => {
          this.sendNotifyCreatedInvoice(invoice, client);
        });
      }
    } catch (err) {
      console.error(err);
    }
  }

  async getPaymentsByTransactionIds(transactionIds: string[]): Promise<PaymentEntity[][]> {
    const payments = await this.createQueryBuilder()
      .select([`${this.entityAlias}.transaction`])
      .where(`${this.entityAlias}.transaction IN(:...transactionIds)`)
      .innerJoinAndSelect(`${this.entityAlias}.payments`, 'payment')
      .getMany();

    return transactionIds.map(
      (transactionId) => payments.find((payment) => payment.transaction === transactionId)?.payments || [],
    );
  }

  createLoader() {
    return {
      getPaymentsByTransactionIds: new DataLoader((transactionIds: string[]) =>
        this.getPaymentsByTransactionIds(transactionIds),
      ),
    };
  }
}
