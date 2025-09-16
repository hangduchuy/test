import { AbstractService } from '@common/abstract.service';
import { EmailCategories } from '@common/constants/email.constant';
import { InvoiceType } from '@common/constants/invoice.constant';
import { NotificationSubType } from '@common/constants/notification.constant';
import { PAYMENT } from '@common/constants/url.constant';
import InvoiceService from '@modules/invoice/invoice.service';
import NotificationService from '@modules/notification/notification.service';
import TransactionEntity from '@modules/transaction/transaction.entity';
import TransactionService from '@modules/transaction/transaction.service';
import { UserEntity } from '@modules/user/user.entity';
import { UserService } from '@modules/user/user.service';
import { BadRequestException, forwardRef, Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { SparkpostService } from '@shared/services/sparkpost.service';
import { validate } from 'class-validator';
import { MyConfigService } from 'src/myConfigService/myConfig.service';
import { DeepPartial, FindConditions, Repository } from 'typeorm';

import PaymentEntity from './payment.entity';

@Injectable()
export default class PaymentService extends AbstractService<PaymentEntity> {
  constructor(
    @InjectRepository(PaymentEntity)
    public readonly paymentRepository: Repository<PaymentEntity>,
    private readonly _transactionService: TransactionService,
    @Inject(forwardRef(() => InvoiceService))
    private readonly _invoiceService: InvoiceService,
    @Inject(forwardRef(() => UserService))
    private readonly _userService: UserService,
    private readonly _notificationService: NotificationService,
    private readonly _sparkpostService: SparkpostService,
    private readonly myConfigService: MyConfigService,
  ) {
    super(paymentRepository);
  }

  /**
   * get transaction of payment
   * @param payment PaymentEntity
   * @returns TransactionEntity
   */
  async getTransactionPayment(payment: PaymentEntity): Promise<TransactionEntity> {
    return this._transactionService
      .createQueryBuilder('transaction')
      .innerJoin('transaction.invoice', 'invoice')
      .innerJoin('invoice.payments', 'payment')
      .where('payment.id = :paymentId', { paymentId: payment.id })
      .getOne() as any;
  }

  /**
   * Send notify to client when payment created
   * @param payment PaymentEntity
   */
  async sendNotifyPaymentCreated(payment: PaymentEntity): Promise<void> {
    /* get target */
    const transaction = await this.getTransactionPayment(payment);
    const invoice = await this._invoiceService.findById(payment.invoice);

    // target will be client | notary
    let targets: UserEntity[] = [];

    if (invoice.type === InvoiceType.NOTARY) {
      targets = [await this._userService.findById(invoice.notary as string)];
    } else {
      const { createdBy, assigners } = await this._transactionService.getClient(transaction);
      targets = [createdBy, ...assigners];
    }

    targets.forEach((target) => {
      // notify
      this._notificationService.create({
        title: 'Payment created',
        subType: NotificationSubType.PAYMENT_CREATED,
        link: `/transaction/${transaction.id}`,
        receiver: target.id,
        description: `A payment has been created for - ${transaction.reference}`,
      });
      // email
      void this._sparkpostService.send(
        PAYMENT.CREATED,
        target.email,
        {
          username: target.email || target.firstName,
          reference: payment.reference || transaction.reference,
          description: transaction.description,
          amount: payment.amount,
          createdAt: payment.createdAt.toString(),
          url: `${this.myConfigService.data.feUrl}/transaction/${transaction.id}`,
        },
        EmailCategories.PAYMENT,
        target.emailDisable,
      );
    });
  }

  /**
   * only execute if invoice type is CLIENT PAY
   * check if transaction is paid (totally client fee of all appointment <= all transaction's payment)
   * @param payment PaymentEntity
   */

  async checkIsPaidStatus(payment: PaymentEntity): Promise<void> {
    // only execute if invoice type is CLIENT PAY
    const invoice = await this._invoiceService.findById(payment.invoice);
    if (invoice.type !== InvoiceType.CLIENT) {
      return;
    }
    // get all related payments relate to transaction
    const allRelatedPayments = await this.paymentRepository
      .createQueryBuilder('payment')
      .innerJoin('payment.invoice', 'invoice')
      .where('invoice.transaction = :transactionId', { transactionId: invoice.transaction })
      .andWhere('invoice.type = :invoiceType', { invoiceType: InvoiceType.CLIENT })
      .getMany();
    // get client paid
    let clientPaid = 0;
    allRelatedPayments.forEach((relatedPayment) => (clientPaid += relatedPayment.amount));
    // get client fee
    const clientFee = await this._transactionService.clientFee(invoice.transaction as unknown as string);
    // enough
    if (clientPaid >= clientFee) {
      await this._transactionService.update({ id: invoice.transaction }, { isPaid: true });
    }
  }

  /**
   * Insert by entity
   *
   * @param {DeepPartial<E>} doc entity to insert
   * @returns {Promise<E>} saved entity
   */
  public async create(doc: DeepPartial<PaymentEntity>): Promise<PaymentEntity> {
    const saveEntity = this.repository.create(doc);

    const errors = await validate(saveEntity);
    if (errors.length) {
      throw new BadRequestException(JSON.stringify(errors[0].constraints));
    }

    const payment = await this.repository.save(saveEntity);

    // send notify payment create
    void this.sendNotifyPaymentCreated(payment);

    // check transaction paid
    await this.checkIsPaidStatus(payment);

    return payment;
  }

  /**
   * Update by object and filter
   *
   * @param filter filter to find record
   * @param updatedDoc value to update
   *
   * @returns update result
   */

  public async update(
    filter: FindConditions<PaymentEntity>,
    updatedDoc: DeepPartial<PaymentEntity>,
  ): Promise<PaymentEntity> {
    const doc = await this.findOne(filter);
    const amountPrevious = doc.amount;

    Object.keys(updatedDoc).forEach((key) => {
      (doc as any)[key] = (updatedDoc as any)[key];
    });

    const errors = await validate(doc);
    if (errors.length) {
      throw new BadRequestException(JSON.stringify(errors[0].constraints));
    }

    const payment = await this.repository.save(doc);

    // only update amount & different & payment for CLIENT_PAY invoice
    if (updatedDoc.amount && amountPrevious !== updatedDoc.amount) {
      await this.checkIsPaidStatus(payment);
    }

    return payment;
  }

  /**
   * get total amount payment of invoice
   * @param invoiceId string
   * @returns number
   */
  async getTotalInvoiceAmount(invoiceId: string): Promise<number> {
    return parseInt(
      (
        await this.paymentRepository
          .createQueryBuilder('payment')
          .select('SUM(payment.amount)', 'sum')
          .where('payment.invoice = :invoiceId', { invoiceId })
          .getRawOne()
      ).sum || 0,
      10,
    );
  }
}
