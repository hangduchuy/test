import { AbstractService } from '@common/abstract.service';
import { AppointmentStatus } from '@common/constants/appointment.constant';
import { AssignmentStatus } from '@common/constants/assignment.constant';
import { IFee, IGeneralPrice } from '@common/constants/price.contant';
import { ScheduledNotaryType } from '@common/constants/transaction.constant';
import AppointmentEntity from '@modules/appointment/appointment.entity';
import AppointmentService from '@modules/appointment/appointment.service';
import PriceSettingService from '@modules/priceSetting/priceSetting.service';
import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import DataLoader from 'dataloader';
import { Repository } from 'typeorm';

import PriceEntity from './price.entity';

@Injectable()
export default class PriceService extends AbstractService<PriceEntity> {
  constructor(
    @InjectRepository(PriceEntity)
    private _priceRepository: Repository<PriceEntity>,
    private _priceSettingService: PriceSettingService,
    @Inject(forwardRef(() => AppointmentService))
    private _appointmentService: AppointmentService,
  ) {
    super(_priceRepository);
  }

  async getAppointmentPrice(
    appointment: AppointmentEntity,
    isSignatoryCreateAppointment?: boolean,
  ): Promise<PriceEntity | undefined> {
    const currentAppointment = await this._appointmentService
      .createQueryBuilder('appointment')
      .innerJoinAndSelect('appointment.price', 'appointmentPrice')
      .leftJoinAndSelect('appointment.assignments', 'assignment', 'assignment.status = :assignmentStatus', {
        assignmentStatus: AssignmentStatus.APPROVED,
      })
      .leftJoinAndSelect('assignment.price', 'assignmentPrice')
      .where('appointment.id = :appointmentId', { appointmentId: appointment.id })
      .getOneOrFail();
    // In case: signatory is appointment creator, should get price from transaction type
    if (isSignatoryCreateAppointment) {
      return this.getPriceByTransactionTypeId(appointment.signatoryTransactionType);
    }

    /* Incase appointment is approved or completed, assignment price is used for appointment price
     * If has negotiation will get negotiated price instead of default
     */
    const approvedStatuses = [AppointmentStatus.APPROVED, AppointmentStatus.COMPLETED];
    const [approvedAssignment] = currentAppointment.assignments;
    if (approvedStatuses.includes(currentAppointment.status) && approvedAssignment) {
      return approvedAssignment.price;
    }

    return currentAppointment.price;
  }

  async getPriceByTransactionTypeId(transactionTypeId: string): Promise<PriceEntity> {
    const defaultPrice = await this._priceSettingService.getTransactionTypePrice(transactionTypeId);

    const price = new PriceEntity();
    price.notaryFeePercentage = defaultPrice.notaryFeePercentage;
    price.notaryInPersonOffer = defaultPrice.notaryGetInPerson;
    price.notaryRONOffer = defaultPrice.notaryGetRON;
    price.systemInPersonFee = defaultPrice.clientInPersonFee;
    price.systemRONFee = defaultPrice.clientRONFee;

    return price;
  }

  /**
   * This function use for get price by appointment type such as In person or RON price
   * @param appointment
   * @param price
   * @returns In person or RON price
   */
  async getAppointmentPriceByAppointmentType(
    appointment: AppointmentEntity,
    isSignatoryCreateAppointment?: boolean,
  ): Promise<IGeneralPrice> {
    const price = await this.getAppointmentPrice(appointment, isSignatoryCreateAppointment);

    return this.getPriceByAppointmentType(appointment, price as any);
  }

  getPriceByAppointmentType(appointment: AppointmentEntity, price: PriceEntity): IGeneralPrice {
    const { notaryInPersonOffer, notaryRONOffer, systemInPersonFee, systemRONFee, notaryFeePercentage } = price;
    const isInPerson = appointment.type === ScheduledNotaryType.IN_PERSON;

    return {
      notaryFeePercentage,
      notaryOffer: isInPerson ? notaryInPersonOffer : notaryRONOffer,
      systemFee: isInPerson ? systemInPersonFee : systemRONFee,
    } as any;
  }

  async calculateInvoicePrice(appointment: AppointmentEntity): Promise<{ notaryFee: number; clientFee: number }> {
    const price = await this.getAppointmentPriceByAppointmentType(appointment);
    const { clientFee, notaryGet } = this.calculateFee(price);

    return {
      clientFee,
      notaryFee: notaryGet,
    };
  }

  async calculateFeeByTransactionIds(transactionIds: string[], type: 'clientFee' | 'notaryGet') {
    const appointments = await this._appointmentService.getManyForCalculatePriceByTransactionIds(transactionIds);

    // sort by transaction id
    const mappedTransactionAppointments = transactionIds.map((transactionId) =>
      appointments.filter((appointment) => appointment.transaction === transactionId),
    );

    return mappedTransactionAppointments.map((transactionAppointments) =>
      this.computeFeeForAppointments(transactionAppointments, type),
    );
  }

  calculateFee(price: IGeneralPrice): IFee {
    const { notaryOffer, notaryFeePercentage, systemFee } = price;
    const notarySystemFee = Math.ceil(notaryFeePercentage * (notaryOffer / 100));

    return {
      clientFee: notaryOffer + systemFee,
      notaryGet: notaryOffer - notarySystemFee,
    };
  }

  async getTotalFeeInTransaction(transactionId: string) {
    const appointments = await this._appointmentService.getManyForCalculatePriceByTransactionIds([transactionId]);
    return this.computeFeeForAppointments(appointments);
  }

  computeFeeForAppointments(appointments: AppointmentEntity[]): IFee;
  computeFeeForAppointments(appointments: AppointmentEntity[], type: 'clientFee' | 'notaryGet'): number;
  computeFeeForAppointments(appointments: AppointmentEntity[], type?: 'clientFee' | 'notaryGet') {
    const result = appointments.reduce(
      (fee, appointment) => {
        const approvedAssignment = appointment.assignments.find(
          (assignment) => assignment.status === AssignmentStatus.APPROVED,
        );
        const price = approvedAssignment?.price || appointment.price;

        const appointmentPrice = this.getPriceByAppointmentType(appointment, price);
        const { clientFee, notaryGet } = this.calculateFee(appointmentPrice);

        fee.clientFee += clientFee;
        fee.notaryGet += notaryGet;

        return fee;
      },
      {
        clientFee: 0,
        notaryGet: 0,
      },
    );
    if (type) {
      return result[type];
    }
    return result;
  }

  async getByTransactionIds(transactionIds: string[]): Promise<PriceEntity[]> {
    const prices = await this.createQueryBuilder()
      .addSelect(['transaction.id'])
      .innerJoin(`${this.entityAlias}.transaction`, 'transaction')
      .where('transaction.id IN(:...transactionIds)', { transactionIds })
      .getMany();

    return transactionIds.map((transactionId) => prices.find((price) => price.transaction.id === transactionId)) as any;
  }

  createLoader() {
    return {
      calculateClientFee: new DataLoader(async (transactionIds: string[]) => {
        return this.calculateFeeByTransactionIds(transactionIds, 'clientFee');
      }),
      calculateNotaryGetFee: new DataLoader(async (transactionIds: string[]) => {
        return this.calculateFeeByTransactionIds(transactionIds, 'notaryGet');
      }),
      getByTransactionIds: new DataLoader((transactionIds: string[]) => this.getByTransactionIds(transactionIds)),
    };
  }
}
