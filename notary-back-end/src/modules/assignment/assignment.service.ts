import { AbstractService } from '@common/abstract.service';
import { OrderConstant } from '@common/constants';
import { AppointmentEvent, AppointmentStatus, AutoAssignStatus } from '@common/constants/appointment.constant';
import {
  AssignmentStatus,
  filteredAssignmentByAppointmentIdSQL,
  filteredAssignmentsQuerySQL,
  TIME_TO_WAIT_FOR_NOTARY,
} from '@common/constants/assignment.constant';
import { EmailCategories } from '@common/constants/email.constant';
import { ActivityLogEnum, LogSubTypeEnum, LogTypeEnum } from '@common/constants/logger.constant';
import { NotificationSubType } from '@common/constants/notification.constant';
import { APPOINTMENT } from '@common/constants/url.constant';
import { RoleType } from '@common/constants/user.constant';
import { OkResponse } from '@common/dto/OkResponse';
import { CommonException, UserException } from '@common/errors';
import { AppointmentException } from '@common/errors/appointment.exception';
import { AssignmentException } from '@common/errors/assignment.exception';
import { wait } from '@common/utils';
import { changeTimezone, getRangeOfDay } from '@common/utils/date.utils';
import { getCurrentUser } from '@common/utils/request-context';
import { ServerException } from '@exceptions/server.exception';
import { IInvitationData } from '@interfaces/INotification';
import AppointmentEntity from '@modules/appointment/appointment.entity';
import AppointmentService from '@modules/appointment/appointment.service';
import LoggerService from '@modules/logger/logger.service';
import NegotiationService from '@modules/negotiation/negotiation.service';
import NotificationService from '@modules/notification/notification.service';
import PriceEntity from '@modules/price/price.entity';
import PriceService from '@modules/price/price.service';
import PriceSettingService from '@modules/priceSetting/priceSetting.service';
import TransactionEntity from '@modules/transaction/transaction.entity';
import { UserEntity } from '@modules/user/user.entity';
import { UserService } from '@modules/user/user.service';
import { BadRequestException, ForbiddenException, forwardRef, Inject, Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { InjectRepository } from '@nestjs/typeorm';
import { SparkpostService } from '@shared/services/sparkpost.service';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import DataLoader from 'dataloader';
import groupBy from 'lodash/groupBy';
import keyBy from 'lodash/keyBy';
import moment from 'moment';
import { MyConfigService } from 'src/myConfigService/myConfig.service';
import {
  Between,
  Connection,
  DeepPartial,
  DeleteResult,
  FindConditions,
  FindManyOptions,
  In,
  Repository,
  UpdateResult,
} from 'typeorm';

import AssignmentEntity from './assignment.entity';
import AssignmentInput from './dto/AssignmentInput';
import { CreateAssignmentInput } from './dto/create-assignment.input';

@Injectable()
export default class AssignmentService extends AbstractService<AssignmentEntity> {
  private logger = new Logger(AssignmentService.name);

  constructor(
    @InjectRepository(AssignmentEntity)
    public readonly assignmentRepository: Repository<AssignmentEntity>,
    @InjectRepository(UserEntity)
    private readonly _userRepository: Repository<UserEntity>,
    @InjectRepository(TransactionEntity)
    private readonly _transactionRepository: Repository<TransactionEntity>,
    private readonly _notificationService: NotificationService,
    private readonly _sparkpostService: SparkpostService,
    private readonly myConfigService: MyConfigService,
    @Inject(forwardRef(() => AppointmentService))
    private readonly _appointmentService: AppointmentService,
    public readonly priceSettingService: PriceSettingService,
    public readonly loggerService: LoggerService,
    private readonly _userService: UserService,
    private readonly _priceService: PriceService,
    @Inject(forwardRef(() => NegotiationService))
    private readonly _negotiationService: NegotiationService,
    private readonly connection: Connection,
  ) {
    super(assignmentRepository);
  }

  // filter all ACCEPTED notaries
  acceptedNotary(appointmentId: string): Promise<UserEntity> {
    return this._userRepository
      .createQueryBuilder('user')
      .innerJoin('user.assignments', 'assignment')
      .where('assignment.status = :status', { status: AssignmentStatus.APPROVED })
      .andWhere('assignment.appointment = :appointmentId', { appointmentId })
      .getOne() as any;
  }

  /**
   * Used every-time update status or create assignment\
   * If appointment already CANCELLED -> do nothing\
   * If appointment already COMPLETED -> do nothing\
   * If there is no assignment, or all assignment was rejected -> OPEN\
   * If there is any approved assignment -> APPROVED\
   * Otherwise -> REQUESTED
   * @param assignment AssignmentEntity
   * @returns
   */
  async updateAppointment(assignment: AssignmentEntity): Promise<void> {
    const appointment = await this._appointmentService.findById(assignment.appointment);
    /* if appointment already cancelled/completed -> ignore do nothing */
    if (appointment.status === AppointmentStatus.CANCELLED || appointment.status === AppointmentStatus.COMPLETED) {
      return;
    }
    switch (assignment.status) {
      /* if new assignment created -> check appointment: just status in case OPEN -> REQUESTED */
      case AssignmentStatus.PENDING: {
        if (appointment.status === AppointmentStatus.OPEN) {
          await this._appointmentService.updateRaw({ id: appointment.id }, { status: AppointmentStatus.REQUESTED });
        }
        break;
      }
      /* if notary approve assignment -> update appointment: APPROVED + notary + price */
      case AssignmentStatus.APPROVED: {
        await this._appointmentService.updateRaw(
          { id: assignment.appointment },
          {
            notary: assignment.notary,
            status: AppointmentStatus.APPROVED,
          },
        );
        break;
      }
      /* if notary rejected -> check all assignments */
      case AssignmentStatus.REJECTED: {
        await this._appointmentService.reUpdateStatus(assignment.appointment);
      }
    }
  }

  // internal function support create assignment
  private async _create(saveEntity: AssignmentEntity, isAutoSign?: boolean): Promise<AssignmentEntity> {
    const assignment = await this.assignmentRepository.save(saveEntity as any);
    if (!isAutoSign) {
      await this.updateAppointment({ ...assignment, status: AssignmentStatus.PENDING } as AssignmentEntity);
    }
    return assignment;
  }

  async checkCreateAssignment(doc: DeepPartial<AssignmentEntity>): Promise<void> {
    const user = getCurrentUser();
    if (!doc.notary || !doc.appointment) {
      throw new Error('Invalid payload');
    }
    const allowedRoles = [RoleType.ADMIN, RoleType.CLIENT, RoleType.SIGNATORY];
    if (!allowedRoles.includes(user.role)) {
      throw new Error('Permission denied');
    }
    const appointment = await this._appointmentService.findById(doc.appointment);
    if (!appointment) {
      throw new Error('Appointment not found');
    }
    if (appointment.status === AppointmentStatus.CANCELLED || appointment.status === AppointmentStatus.COMPLETED) {
      throw new Error('Appointment was cancelled or completed');
    }
    const notary = await this._userRepository.findOne(doc.notary);
    if (notary?.role !== RoleType.NOTARY || !notary?.isVerified) {
      throw new Error('Notary not found or was not verified');
    }
  }

  // override create service
  public async create(doc: DeepPartial<AssignmentInput>, isAutoSign?: boolean): Promise<AssignmentEntity> {
    const saveEntity = this.assignmentRepository.create(doc);

    const errors = await validate(saveEntity);
    if (errors.length) {
      throw new BadRequestException(JSON.stringify(errors[0].constraints));
    }

    const appointment = await this._appointmentService.findOne(
      {
        id: doc.appointment,
      },
      {
        relations: ['price'],
      },
    );

    if (!appointment) {
      throw new BadRequestException(AppointmentException.NOT_FOUND);
    }

    const { notaryInPersonOffer, notaryRONOffer, systemRONFee, notaryFeePercentage, systemInPersonFee } =
      appointment.price;
    const assignmentPrice = await this._priceService.create({
      notaryInPersonOffer,
      notaryRONOffer,
      systemRONFee,
      notaryFeePercentage,
      systemInPersonFee,
    });
    saveEntity.price = assignmentPrice;
    const assignment = await this._create(saveEntity, isAutoSign);

    void this.sendCreateNotify(assignment);

    return assignment;
  }

  /**
   *
   * @param input CreateAssignmentInput
   * @returns OkResponse return OkResponse until implement cache update in FE
   */
  async requestNotary(input: CreateAssignmentInput): Promise<OkResponse> {
    try {
      this._validateUserPermissions();

      const { notary, appointment } = await this.validateRequestInput(input);
      await this._validateAssignmentNotExists(appointment.id, notary.id);

      await this._createAssignmentWithTransaction(appointment, notary);
      return { ok: true };
    } catch (error) {
      throw new ServerException({
        error,
        logger: this.logger,
        serveMessage: AssignmentException.REQUEST_NOTARY_ERROR,
      });
    }
  }

  private async _validateAssignmentNotExists(appointmentId: string, notaryId: string): Promise<void> {
    const existingAssignment = await this.createQueryBuilder('assignment')
      .select('1')
      .where('assignment.appointment = :appointmentId', { appointmentId })
      .andWhere('assignment.notary = :notaryId', { notaryId })
      .andWhere('assignment.status IN(:...statuses)', {
        statuses: [AssignmentStatus.APPROVED, AssignmentStatus.NEGOTIATING, AssignmentStatus.PENDING],
      })
      .getRawOne();

    if (existingAssignment) {
      throw new BadRequestException(AssignmentException.ALREADY_REQUESTED);
    }
  }

  private async _createAssignmentWithTransaction(
    appointment: AppointmentEntity,
    notary: UserEntity,
  ): Promise<AssignmentEntity> {
    const queryRunner = this.connection.createQueryRunner();
    await queryRunner.connect();

    try {
      await queryRunner.startTransaction();

      const { notaryInPersonOffer, notaryRONOffer, systemRONFee, notaryFeePercentage, systemInPersonFee } =
        appointment.price;

      const priceEntity = queryRunner.manager.create(PriceEntity, {
        notaryInPersonOffer,
        notaryRONOffer,
        systemRONFee,
        notaryFeePercentage,
        systemInPersonFee,
      });
      const price = await queryRunner.manager.save(priceEntity);

      const assignmentEntity = queryRunner.manager.create(AssignmentEntity, {
        notary: notary.id,
        appointment: appointment.id,
        price,
      });
      const assignment = await queryRunner.manager.save(assignmentEntity);

      if (appointment.status === AppointmentStatus.OPEN) {
        await queryRunner.manager.update(
          AppointmentEntity,
          { id: appointment.id },
          { status: AppointmentStatus.REQUESTED },
        );
      }

      await queryRunner.commitTransaction();
      return assignment;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  private _validateUserPermissions(): void {
    const user = getCurrentUser();
    const allowedRoles = [RoleType.ADMIN, RoleType.CLIENT, RoleType.SIGNATORY];

    if (!allowedRoles.includes(user.role)) {
      throw new ForbiddenException(CommonException.PERMISSION_DENIED);
    }
  }

  private async validateRequestInput(input: CreateAssignmentInput) {
    const { notaryId, appointmentId } = input;

    const appointment = await this._appointmentService
      .createQueryBuilder('appointment')
      .innerJoinAndSelect('appointment.price', 'price')
      .where('appointment.id = :appointmentId', { appointmentId })
      .getOne();
    if (!appointment) {
      throw new BadRequestException(AppointmentException.NOT_FOUND);
    }

    const completedStatuses = [AppointmentStatus.COMPLETED, AppointmentStatus.APPROVED, AppointmentStatus.CANCELLED];
    if (completedStatuses.includes(appointment.status)) {
      throw new BadRequestException(AppointmentException.ALREADY_COMPLETED);
    }

    const notary = await this._userService.findOne(
      {
        id: notaryId,
        role: RoleType.NOTARY,
        isVerified: true,
      },
      {
        select: ['id'],
      },
    );

    if (!notary) {
      throw new BadRequestException(UserException.NOTARY_INVALID);
    }

    return { appointment, notary };
  }

  // override create many service
  public async createMany(docs: DeepPartial<AssignmentInput[]>): Promise<AssignmentEntity[]> {
    const results: AssignmentEntity[] = [];
    for (const doc of docs) {
      results.push(await this.create(doc as any));
    }
    return results;
  }

  // find assignment's client
  findClient(assignment: AssignmentEntity, isSigCreateAppointment: boolean): Promise<UserEntity> {
    if (isSigCreateAppointment) {
      // Signatory can create appointment by themself, there is no client company
      // signatories now will be the clients
      return this._userRepository
        .createQueryBuilder('user')
        .innerJoin('user.assignedSignatoryAppointment', 'assignedSignatoryAppointment')
        .innerJoin('assignedSignatoryAppointment.assignments', 'assignment')
        .where('assignment.id = :assignment', { assignment: assignment.id })
        .getOne() as any;
    }
    return this._userRepository
      .createQueryBuilder('user')
      .innerJoin('user.assignedTransactions', 'assignedTransaction')
      .innerJoin('assignedTransaction.appointments', 'appointment')
      .innerJoin('appointment.assignments', 'assignment')
      .where('assignment.id = :assignment', { assignment: assignment.id })
      .getOne() as any;
  }

  // find assignment's transaction
  findTransaction(assignment: AssignmentEntity): Promise<TransactionEntity> {
    return this._transactionRepository
      .createQueryBuilder('transaction')
      .innerJoin('transaction.appointments', 'appointment')
      .innerJoin('appointment.assignments', 'assignment')
      .where('assignment.id = :assignment', { assignment: assignment.id })
      .getOne() as any;
  }

  // find assignment's appointment
  findAppointment(assignment: AssignmentEntity): Promise<AppointmentEntity> {
    return this._appointmentService.findById(assignment.appointment);
  }

  // send notify when update assignment status
  async sendNotifyAndLog(assignment: AssignmentEntity): Promise<void> {
    try {
      const notary = await this._userRepository.findOne(assignment.notary);
      const appointment = await this._appointmentService.findById(assignment.appointment);
      const latestNotaryNegotiation = await this._negotiationService.findOne(
        {
          assignment: assignment.id,
        },
        {
          order: {
            createdAt: OrderConstant.DESC,
          },
          relations: ['user'],
        },
      );
      const user = latestNotaryNegotiation?.user as unknown as UserEntity;
      if (user?.role !== RoleType.NOTARY) {
        return;
      }
      const isSigCreateAppointment = !!appointment.signatoryTransactionType;
      // The appointment signatory does not belong to the transaction
      const transaction = isSigCreateAppointment
        ? null
        : await this._transactionRepository.findOne(appointment.transaction);
      let subType: LogSubTypeEnum;
      switch (assignment.status) {
        case AssignmentStatus.APPROVED:
          subType = LogSubTypeEnum.ACCEPT_APPOINTMENT;
          void this.sendApproveNotify(assignment);
          break;
        case AssignmentStatus.REJECTED:
          subType = LogSubTypeEnum.REJECT_APPOINTMENT;
          void this.sendRejectNotify(assignment);
          break;
        case AssignmentStatus.PENDING:
          subType = LogSubTypeEnum.NEGOTIATE_APPOINTMENT;
          void this.sendCreateNotify(assignment);
      }
      if (subType!) {
        void this.loggerService.create({
          transaction: transaction?.id,
          user: notary!.id as any,
          activityType: ActivityLogEnum.STATUS,
          details: {
            message: this.loggerService.generateActivityMessage({
              subType: subType!,
              assignment,
              user: notary,
              negotiation: latestNotaryNegotiation,
              currentAppointment: appointment,
              currentTransaction: transaction as any,
            } as any) as any,
          },
          type: LogTypeEnum.APPOINTMENT,
        });
      }
    } catch (err) {
      console.error(err);
    }
  }

  // if new assignment created -> send notify to NOTARY
  async sendCreateNotify(assignment: AssignmentEntity): Promise<void> {
    const send = async (
      notary: UserEntity,
      appointmentId: string,
      client: UserEntity,
      appointment: AppointmentEntity,
      transaction?: TransactionEntity,
    ): Promise<void> => {
      const isSignatoryCreateAppointment = !!appointment.signatoryTransactionType;

      const appointmentQuery: FindConditions<AppointmentEntity> | FindManyOptions<AppointmentEntity> = {
        status: AppointmentStatus.APPROVED,
        notary: notary.id,
      };
      if (notary.availabilityTimezone) {
        const userAppointmentDate = changeTimezone(appointment.date, notary.availabilityTimezone);
        const appointmentDayRange = getRangeOfDay(userAppointmentDate);
        appointmentQuery.date = Between(appointmentDayRange.startTime, appointmentDayRange.endTime);
      }
      const currentAppointments = await this._appointmentService.find(appointmentQuery);
      // first 1st element is this appointment
      const assignedDistanceAppointments = await Promise.all([
        this._appointmentService.assignSingleAppointmentDistance(appointment, notary),
        ...currentAppointments.map((ca) => this._appointmentService.assignSingleAppointmentDistance(ca, notary)),
      ]);

      const priceByAppointmentType = await this._priceService.getAppointmentPriceByAppointmentType(
        appointment,
        isSignatoryCreateAppointment,
      );

      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const [currentAppointment, ...otherAppointments] = assignedDistanceAppointments;
      // Other notary's appointment without current appointment
      const currentOtherNotaryAppointments = await Promise.all(
        otherAppointments.map(async (assignedDistanceAppointment) => {
          const appointmentPrice =
            await this._priceService.getAppointmentPriceByAppointmentType(assignedDistanceAppointment);
          return {
            date: assignedDistanceAppointment.date,
            address: assignedDistanceAppointment.address,
            description: assignedDistanceAppointment.description,
            distance: assignedDistanceAppointment.distance,
            price: appointmentPrice.notaryOffer,
            duration: assignedDistanceAppointment.duration,
          };
        }),
      );
      // notify
      const notaryPrice = priceByAppointmentType.notaryOffer;
      const { notaryFeePercentage } = priceByAppointmentType;
      // Income percent notary has to pay to system
      const notarySystemFee = Math.ceil((notaryPrice * notaryFeePercentage) / 100);

      this._notificationService.create({
        title: 'New appointment invitation received',
        subType: NotificationSubType.APPOINTMENT_ASSIGNED,
        link: `/appointments?priorityId=${appointmentId}&detail=true&tab=all`,
        receiver: notary.id,
        description: 'You are assigned to an appointment!',
        data: {
          detail: {
            appointmentId,
            notarySystemFee,
            notaryFeePercentage,
            assignmentId: assignment.id,
            description: appointment.description,
            date: appointment.date,
            address: appointment.address,
            distance: assignedDistanceAppointments[0].distance,
            duration: appointment.duration,
            price: notaryPrice,
            currentAppointments: currentOtherNotaryAppointments,
          },
        } as IInvitationData,
      });
      // email
      void this._sparkpostService.send(
        APPOINTMENT.ASSIGN,
        notary.email,
        {
          client,
          transaction,
          appointment,
          username: notary.email || notary.firstName,
          url: `${this.myConfigService.data.feUrl}/appointments?priorityId=${appointmentId}&detail=true&tab=all`,
        },
        EmailCategories.ASSIGNMENT,
        notary.emailDisable,
      );
    };

    const notaryFound = await this._userRepository.findOne({ where: { id: assignment.notary } });
    const appointmentFound = await this.findAppointment(assignment);
    const isSigCreateAppointment = !!appointmentFound?.signatoryTransactionType;
    const clientFound = await this.findClient(assignment, isSigCreateAppointment);

    const transactionFound = isSigCreateAppointment ? null : await this.findTransaction(assignment);

    await send(notaryFound as any, assignment.appointment, clientFound, appointmentFound, transactionFound as any);
    return;
  }

  // when notary approve assignment -> send notify to CLIENT
  async sendApproveNotify(assignment: AssignmentEntity): Promise<void> {
    const send = (client: UserEntity, appointment: AppointmentEntity, transaction?: TransactionEntity): void => {
      // notify
      this._notificationService.create({
        title: 'Notary approved appointment',
        subType: NotificationSubType.APPOINTMENT_APPROVED,
        link: `/appointments?priorityId=${appointment.id}&detail=true&tab=all`,
        receiver: client.id,
        description: `${transaction?.reference} - Notary approved your appointment`,
      });
      // email
      void this._sparkpostService.send(
        APPOINTMENT.APPROVED,
        client.email,
        {
          transaction,
          appointment,
          client,
          username: client.email || client.firstName,
          url: `${this.myConfigService.data.feUrl}/appointments?priorityId=${appointment.id}&detail=true&tab=all`,
        },
        EmailCategories.APPOINTMENT,
        client.emailDisable,
      );
    };

    const appointmentFound = await this.findAppointment(assignment);

    const isSigCreateAppointment = !!appointmentFound?.signatoryTransactionType;
    const transactionFound = isSigCreateAppointment ? null : await this.findTransaction(assignment);
    const clientFound = await this.findClient(assignment, isSigCreateAppointment);

    send(clientFound, appointmentFound, transactionFound as any);
    return;
  }

  // when notary reject assignment -> send notify to ADMIN(s)
  async sendRejectNotify(assignment: AssignmentEntity): Promise<void> {
    const send = (
      client: UserEntity,
      transaction: TransactionEntity,
      appointment: AppointmentEntity,
      admins: UserEntity[],
    ): void => {
      const targets = [client, ...admins];
      targets.forEach((target) => {
        // notify
        this._notificationService.create({
          title: 'Notary rejected appointment',
          subType: NotificationSubType.APPOINTMENT_REJECTED,
          link: `/appointments?priorityId=${appointment.id}&detail=true&tab=all`,
          receiver: target.id,
          description: `${transaction?.reference} - Notary rejected appointment`,
        });
        // email
        void this._sparkpostService.send(
          APPOINTMENT.REJECT,
          target.email,
          {
            transaction,
            appointment,
            client,
            username: target.email || target.firstName,
            url: `${this.myConfigService.data.feUrl}/appointments?priorityId=${appointment.id}&detail=true&tab=all`,
          },
          EmailCategories.APPOINTMENT,
          target.emailDisable,
        );
      });
    };

    const adminsFound = await this._userRepository.find({ where: { role: RoleType.ADMIN } });

    const appointmentFound = await this.findAppointment(assignment);
    const isSigCreateAppointment = !!appointmentFound.signatoryTransactionType;
    const clientFound = await this.findClient(assignment, isSigCreateAppointment);
    const transactionFound = isSigCreateAppointment ? null : await this.findTransaction(assignment);

    send(clientFound, transactionFound as any, appointmentFound, adminsFound);
    return;
  }

  async checkApprovedCondition(doc: AssignmentEntity, updateDoc: DeepPartial<AssignmentInput>): Promise<boolean> {
    // require update status approved
    const isUpdateStatusApproved = updateDoc.status === AssignmentStatus.APPROVED;
    if (isUpdateStatusApproved) {
      const allAssignments = await this.find({ appointment: doc.appointment });
      // Return false if another assignment has been approved
      return !allAssignments.some(
        (assignment) => assignment.status === AssignmentStatus.APPROVED && assignment.id !== doc.id,
      );
    }
    return true;
  }

  async checkUpdateAssignment(filter: FindConditions<AssignmentEntity>): Promise<void> {
    const user = getCurrentUser();
    const assignment = await this.findOne(filter);
    if (!assignment) {
      throw new Error('Assignment not found');
    }
    if (
      user.role !== RoleType.ADMIN &&
      user.role !== RoleType.SIGNATORY &&
      user.role !== RoleType.CLIENT &&
      user.id !== assignment.notary
    ) {
      throw new Error('Permission denied, only ADMIN/NOTARY/SIGNATORY can use this API');
    }
  }

  // override update service
  public async update(
    filter: FindConditions<AssignmentEntity>,
    updatedDoc: DeepPartial<AssignmentInput>,
  ): Promise<AssignmentEntity> {
    const doc = await this.findOne(filter);

    // check approved condition
    const isAbleToApproved = await this.checkApprovedCondition(doc, updatedDoc);

    if (!isAbleToApproved) {
      throw new BadRequestException(AppointmentException.APPROVED_BEFORE);
    }

    Object.keys(updatedDoc).forEach((key: any) => {
      (doc as any)[key] = (updatedDoc as any)[key];
    });

    const errors = await validate(doc);
    if (errors.length) {
      throw new BadRequestException(JSON.stringify(errors[0].constraints));
    }

    const assignment = await this.repository.save(doc as any);

    if (updatedDoc.status) {
      void this.sendNotifyAndLog(doc);
      await this.updateAppointment(doc);
    }

    return assignment as any;
  }

  // override update many service
  public async updateMany(
    filterList: FindConditions<AssignmentEntity>[],
    updatedDoc: DeepPartial<AssignmentInput>[],
  ): Promise<AssignmentEntity[]> {
    if (filterList.length !== updatedDoc.length) {
      throw new Error('Invalid payload');
    }
    // use for loop to execute task sequentially
    const results: AssignmentEntity[] = [];
    for (let ind = 0; ind < filterList.length; ind++) {
      results.push(await this.update(filterList[ind], updatedDoc[ind]));
    }
    return results;
  }

  /**
   * This function used in case want to update many records with same condition (WHERE)
   * @param filter AssignmentEntity
   * @param updatedDoc AssignmentEntity
   * @returns UpdateResult
   */
  updateManyEntityOneCondition(
    filter: FindConditions<AssignmentEntity>,
    updatedDoc: DeepPartial<AssignmentEntity>,
  ): Promise<UpdateResult> {
    return this.assignmentRepository.update(filter, updatedDoc as any);
  }

  public async delete(filter: string | string[] | FindConditions<AssignmentEntity>): Promise<DeleteResult> {
    if (typeof filter === 'string') {
      await this.deleteOne(filter);
      return { affected: 1, raw: null };
    }
    const deletedAssignments = await this.deleteMany(filter);
    return { affected: deletedAssignments.length, raw: null };
  }

  async deleteOne(filter: string): Promise<AssignmentEntity> {
    const assignment = await this.findById(filter);
    if (!assignment) {
      throw new Error('Assignment not found');
    }
    await this.assignmentRepository.softDelete(filter);
    await this._appointmentService.reUpdateStatus(assignment.appointment);
    return assignment;
  }

  async deleteMany(filters: string[] | FindConditions<AssignmentEntity>): Promise<AssignmentEntity[]> {
    const assignments = await this.find(Array.isArray(filters) ? { id: In(filters) } : filters);
    for (const assignment of assignments) {
      await this.deleteOne(assignment.id);
    }
    return assignments;
  }

  async getRequiredScanDocAssignments(): Promise<AssignmentEntity[]> {
    const user = getCurrentUser();
    return this.assignmentRepository
      .createQueryBuilder('assignment')
      .innerJoin('assignment.appointment', 'appointment')
      .innerJoin('appointment.transaction', 'transaction')
      .where('appointment.status NOT IN(:...excludedStatus)', {
        excludedStatus: [AppointmentStatus.CANCELLED, AppointmentStatus.COMPLETED],
      })
      .andWhere('transaction.requiredScanDoc = TRUE')
      .andWhere('assignment.notary = :notaryId', { notaryId: user.id })
      .andWhere('assignment.status = :assignmentStatus', { assignmentStatus: AssignmentStatus.APPROVED })
      .getMany();
  }

  @OnEvent(AppointmentEvent.ASSIGN_NOTARY)
  async autoAssignNotary({
    appointment,
    user,
    transaction,
  }: {
    appointment: AppointmentEntity;
    user: UserEntity;
    transaction?: TransactionEntity;
  }): Promise<void> {
    try {
      const invalidAppointmentStatuses = [AppointmentStatus.COMPLETED, AppointmentStatus.APPROVED];
      if (invalidAppointmentStatuses.includes(appointment.status)) {
        throw Error(AppointmentException.CAN_NOT_AUTO_ASSIGN);
      }
      const [notaries] = await this._userService.getNotary({
        address: appointment.address?.address1,
        coordinate: appointment.address?.coordinate,
        state: appointment.address?.state,
        dateTime: moment(appointment.date).toISOString(),
        duration: appointment.duration,
        requiredScanDoc: transaction?.requiredScanDoc,
        transactionId: transaction?.id,
      });
      // If not found any appropriate notary
      if (notaries?.length === 0) {
        this._notificationService.create({
          receiver: user.id,
          link: `/transaction/${transaction?.id}`,
          title: 'There are not appropriate notaries to auto assign now',
          description: 'Please manually assign them to your appointment later',
        });
        if (appointment.autoAssignStatus !== AutoAssignStatus.NONE) {
          await this._appointmentService.update(
            {
              id: appointment.id,
            },
            {
              autoAssignStatus: AutoAssignStatus.NONE,
            },
          );
        }
        return;
      }

      const isAutoAssign = true;
      for (const [index, notary] of notaries.entries()) {
        // in case: pause auto assign
        const existAppointment = await this._appointmentService.findOne({ id: appointment.id });
        if (existAppointment.autoAssignStatus !== AutoAssignStatus.RUNNING) {
          break;
        }
        // Ignore invalid notary
        try {
          await this.checkCreateAssignment({
            notary: notary.id,
            appointment: appointment.id,
          });
        } catch (error) {
          continue;
        }

        // Skip if notary is already requested
        const existAssignment = await this.findOne({ notary: notary.id, appointment: appointment.id });
        const matchedStatuses = [AssignmentStatus.APPROVED, AssignmentStatus.NEGOTIATING];
        if (matchedStatuses.includes(existAssignment?.status)) {
          continue;
        }

        // create assignment
        await this.create({ notary: notary.id, appointment: appointment.id }, isAutoAssign);

        // update status for appointment when first notary have been assigned
        if (index === 0) {
          await this._appointmentService.update(
            {
              id: appointment.id,
            },
            {
              status: AppointmentStatus.REQUESTED,
            },
          );
        }

        await wait(TIME_TO_WAIT_FOR_NOTARY); // Wait 30s for notary approve

        // in case : notary accepted
        const currentAppointment = await this._appointmentService.findOne({ id: appointment.id });
        const isApproved = currentAppointment.status === AppointmentStatus.APPROVED;
        if (isApproved) {
          break;
        }
      }
      // handle when all notary has been requested
      const requestedAppointment = await this._appointmentService.findOne({ id: appointment.id });
      const isAllAppointmentRequested = requestedAppointment.autoAssignStatus !== AutoAssignStatus.PAUSE;
      const isApprovedAppointment = requestedAppointment.status === AppointmentStatus.APPROVED;

      if (isAllAppointmentRequested || isApprovedAppointment) {
        await this._appointmentService.update(
          {
            id: appointment.id,
          },
          {
            autoAssignStatus: AutoAssignStatus.NONE,
          },
        );
      }
    } catch (error) {
      const existAssignment = await this.findOne({ appointment: appointment.id });
      const assignmentStatus = existAssignment ? AppointmentStatus.REQUESTED : AppointmentStatus.OPEN;
      await this._appointmentService.update(
        {
          id: appointment.id,
        },
        {
          status: assignmentStatus,
          autoAssignStatus: AutoAssignStatus.NONE,
        },
      );
    }
  }

  async getValidAssignments(appointmentId?: string): Promise<AssignmentEntity[]> {
    const sql = appointmentId ? filteredAssignmentByAppointmentIdSQL([appointmentId]) : filteredAssignmentsQuerySQL;
    const assignments: AssignmentEntity[] = await this.assignmentRepository.query(sql);
    return plainToInstance(AssignmentEntity, assignments);
  }

  createLoader() {
    return {
      getValidAssignments: new DataLoader(async (appointmentIds: string[]) => {
        const sql = appointmentIds?.length
          ? filteredAssignmentByAppointmentIdSQL(appointmentIds)
          : filteredAssignmentsQuerySQL;
        const assignment = await this.assignmentRepository.query(sql);
        const assignmentGroupByAppointment = groupBy(assignment, 'appointment');
        return appointmentIds.map((id) => {
          return assignmentGroupByAppointment[id];
        });
      }),
      resolvePrice: new DataLoader(async (assignmentIds: string[]) => {
        const result = await this.assignmentRepository.findByIds(assignmentIds, { relations: ['price'] });
        const resultGroupBy = keyBy(result, 'id');
        return assignmentIds.map((id) => {
          return resultGroupBy[id]?.price;
        });
      }),
    };
  }
}
