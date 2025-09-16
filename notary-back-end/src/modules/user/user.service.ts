import { AbstractService } from '@common/abstract.service';
import { UserConstant } from '@common/constants';
import { AppointmentStatus } from '@common/constants/appointment.constant';
import { AssignmentStatus } from '@common/constants/assignment.constant';
import { ISO_DATE_FORMAT } from '@common/constants/date';
import { EmailCategories } from '@common/constants/email.constant';
import Order from '@common/constants/order.constant';
import {
  DEFAULT_TRANSACTION_APPOINTMENT_DURATION,
  TransactionStatusEnum,
} from '@common/constants/transaction.constant';
import { USER } from '@common/constants/url.constant';
import { invoiceUserBaseSQL, invoiceUserSubSQLs, RoleType } from '@common/constants/user.constant';
import { PageOptionsDto } from '@common/dto/PageOptionsDto';
import { CommonException } from '@common/errors';
import { generateException } from '@common/utils';
import { formatAddress } from '@common/utils/address';
import { checkAvailability } from '@common/utils/date.utils';
import { getCoordinate, getDistance, milesToMeters, sortDistanceAvailable } from '@common/utils/geo.utils';
import { getCurrentUser } from '@common/utils/request-context';
import { generateSQL } from '@common/utils/string.utils';
import { sortNotaryByFavorite } from '@common/utils/user.ultils';
import { IInvoiceUserQuerySQL } from '@interfaces/IUser';
import AppointmentEntity from '@modules/appointment/appointment.entity';
import AppointmentService from '@modules/appointment/appointment.service';
import AssignmentEntity from '@modules/assignment/assignment.entity';
import AssignmentService from '@modules/assignment/assignment.service';
import CompanyEntity from '@modules/company/company.entity';
import CompanyService from '@modules/company/company.service';
import CompanyInput from '@modules/company/dto/CompanyInput';
import ContactEntity from '@modules/contact/contact.entity';
import ContactService from '@modules/contact/contact.service';
import ContactInput from '@modules/contact/dto/ContactInput';
import { ElasticsearchService } from '@modules/elasticsearch/elasticsearch.service';
import EmailInput from '@modules/email/dto/EmailInput';
import EmailEntity from '@modules/email/email.entity';
import EmailService from '@modules/email/email.service';
import FileService from '@modules/file/file.service';
import InvoiceService from '@modules/invoice/invoice.service';
import LocationEntity from '@modules/location/location.entity';
import MessageService from '@modules/message/message.service';
import NotificationService from '@modules/notification/notification.service';
import PaymentService from '@modules/payment/payment.service';
import { REDIS_CLIENT } from '@modules/redis/redis.constants';
import TransactionEntity from '@modules/transaction/transaction.entity';
import TransactionService from '@modules/transaction/transaction.service';
import UserFavoriteService from '@modules/userFavorite/userFavorite.service';
import UsersLocationsService from '@modules/usersLocations/usersLocations.service';
import WorkdayEntity from '@modules/workday/workday.entity';
import WorkdayService from '@modules/workday/workday.service';
import WorktimeEntity from '@modules/worktime/worktime.entity';
import WorktimeService from '@modules/worktime/worktime.service';
import { BadRequestException, forwardRef, Inject, Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { SparkpostService } from '@shared/services/sparkpost.service';
import { plainToInstance } from 'class-transformer';
import { isEmail, validate } from 'class-validator';
import DataLoader from 'dataloader';
import { Redis } from 'ioredis';
import keyBy from 'lodash/keyBy';
import moment from 'moment';
import { Brackets, DeepPartial, FindConditions, FindManyOptions, In, Not, Repository } from 'typeorm';

import { AwsS3Service } from '../../shared/services/aws-s3.service';
import { ValidatorService } from '../../shared/services/validator.service';
import { UserRegisterDto } from '../auth/dto/UserRegisterDto';
import UserArgs from './dto/UserArgs';
import UserInput from './dto/UserInput';
import { UserEntity } from './user.entity';

@Injectable()
export class UserService extends AbstractService<UserEntity> {
  constructor(
    @InjectRepository(UserEntity)
    public readonly userRepository: Repository<UserEntity>,
    public readonly validatorService: ValidatorService,
    public readonly awsS3Service: AwsS3Service,
    @Inject(forwardRef(() => TransactionService))
    public readonly transactionService: TransactionService,
    @Inject(REDIS_CLIENT) private readonly _redisClient: Redis,
    @Inject(forwardRef(() => AppointmentService))
    public readonly appointmentService: AppointmentService,
    public readonly workdayService: WorkdayService,
    public readonly worktimeService: WorktimeService,
    private readonly _emailService: EmailService,
    private readonly _contactService: ContactService,
    @Inject(forwardRef(() => CompanyService))
    public readonly companyService: CompanyService,
    @Inject(forwardRef(() => AssignmentService))
    public readonly assignmentService: AssignmentService,
    public readonly notificationService: NotificationService,
    public readonly sparkpostService: SparkpostService,
    @Inject(forwardRef(() => UsersLocationsService))
    public readonly usersLocationsService: UsersLocationsService,
    @Inject(forwardRef(() => FileService))
    public readonly fileService: FileService,
    @Inject(forwardRef(() => PaymentService))
    public readonly paymentService: PaymentService,
    @Inject(forwardRef(() => InvoiceService))
    public readonly invoiceService: InvoiceService,
    @Inject(forwardRef(() => MessageService))
    public readonly messageService: MessageService,
    public readonly elsService: ElasticsearchService,
    private readonly _userFavoriteService: UserFavoriteService,
  ) {
    super(userRepository);
  }

  async findByUsernameOrEmail(options: Partial<{ username: string; email: string }>): Promise<UserEntity | undefined> {
    const queryBuilder = this.userRepository.createQueryBuilder('user');

    if (options.email) {
      queryBuilder.orWhere('user.email = :email', {
        email: options.email,
      });
    }
    if (options.username) {
      queryBuilder.orWhere('user.username = :username', {
        username: options.username,
      });
    }

    return queryBuilder.getOne();
  }

  async createUser(userRegisterDto: UserRegisterDto /* , file?: IFile */): Promise<UserEntity> {
    // let avatar: string;

    // if (file) {
    //   if (!this.validatorService.isImage(file.mimetype)) {
    //     throw new FileNotImageException();
    //   }

    //   avatar = await this.awsS3Service.uploadImage(file);
    // }

    const user = this.userRepository.create(userRegisterDto);

    return this.userRepository.save(user as any) as any;
  }

  private async _updateContactEmailUser(emailInputs: EmailInput[], contactInputs: ContactInput[], userId: string) {
    const tasks = [];
    if (Array.isArray(emailInputs)) {
      const existingEmails = await this._emailService.find({ user: userId });
      const email: {
        newDocs: EmailInput[];
        updateFilters: { id: string }[];
        updateDocs: EmailInput[];
        deleteIds: string[];
      } = { newDocs: [], updateDocs: [], deleteIds: [], updateFilters: [] };
      emailInputs.forEach((emailInput) => {
        if (typeof emailInput.id === 'string') {
          email.updateDocs.push(emailInput);
          email.updateFilters.push({ id: emailInput.id });
        } else {
          email.newDocs.push({ ...emailInput, user: userId });
        }
      });
      existingEmails.forEach((existingEmail) => {
        let isExisting = false;
        for (const updateEmail of email.updateDocs) {
          if (updateEmail.id === existingEmail.id) {
            isExisting = true;
            break;
          }
        }
        if (!isExisting) {
          email.deleteIds.push(existingEmail.id);
        }
      });
      if (email.newDocs.length > 0) {
        tasks.push(this._emailService.createMany(email.newDocs as unknown as EmailEntity[]));
      }
      if (email.updateDocs.length > 0) {
        tasks.push(this._emailService.updateMany(email.updateFilters, email.updateDocs));
      }
      if (email.deleteIds.length > 0) {
        tasks.push(this._emailService.delete(email.deleteIds));
      }
    }

    if (Array.isArray(contactInputs)) {
      const existingContacts = await this._contactService.find({ userId });
      const contact: {
        newDocs: ContactInput[];
        updateFilters: { id: string }[];
        updateDocs: ContactInput[];
        deleteIds: string[];
      } = { newDocs: [], updateDocs: [], deleteIds: [], updateFilters: [] };
      contactInputs.forEach((contactInput) => {
        if (typeof contactInput.id === 'string') {
          contact.updateDocs.push(JSON.parse(JSON.stringify(contactInput)));
          contact.updateFilters.push({ id: contactInput.id });
        } else {
          contact.newDocs.push({ ...contactInput, userId });
        }
      });
      existingContacts.forEach((existingContact) => {
        let isExisting = false;
        for (const updateContact of contact.updateDocs) {
          if (updateContact.id === existingContact.id) {
            isExisting = true;
            break;
          }
        }
        if (!isExisting) {
          contact.deleteIds.push(existingContact.id);
        }
      });
      if (contact.newDocs.length > 0) {
        tasks.push(this._contactService.createMany(contact.newDocs as unknown as ContactEntity[]));
      }
      if (contact.updateDocs.length > 0) {
        tasks.push(this._contactService.updateMany(contact.updateFilters, contact.updateDocs as any));
      }
      if (contact.deleteIds.length > 0) {
        tasks.push(this._contactService.delete(contact.deleteIds));
      }
    }
    await Promise.all(tasks);
  }

  // ======================== override ========================
  // create
  public async create(doc: DeepPartial<UserEntity>): Promise<UserEntity> {
    const saveEntity = this.userRepository.create(doc);

    const errors = await validate(saveEntity);
    if (errors.length) {
      throw new BadRequestException(JSON.stringify(errors[0].constraints));
    }

    return this.userRepository.save(saveEntity as any) as any;
  }

  // create many
  public async createMany(docs: UserEntity[]): Promise<UserEntity[]> {
    const saveEntities = this.userRepository.create(docs as any);

    const errorsByEntity = await Promise.all(saveEntities.map((e) => validate(e)));

    if (errorsByEntity.length) {
      errorsByEntity.forEach((err) => {
        if (err.length) {
          throw new BadRequestException(JSON.stringify(err[0].constraints));
        }
      });
    }

    return this.userRepository.save(saveEntities as any) as any;
  }

  // update
  public async update(filter: FindConditions<UserEntity>, updatedDoc: DeepPartial<UserEntity>): Promise<UserEntity> {
    const doc = await this.findOne(filter);
    const previousStatus = doc.status;

    if (!doc) {
      throw new InternalServerErrorException(`Can not find record with filter ${JSON.stringify(filter)}`);
    }

    Object.keys(updatedDoc).forEach((key) => {
      if (key === 'company' || key === 'forceUpdate') {
        return;
      }
      (doc as any)[key] = (updatedDoc as any)[key];
    });

    const errors = await validate(doc);
    console.log('🚀 ~ UserService ~ update ~ errors:', errors);
    if (errors.length) {
      throw new BadRequestException(JSON.stringify(errors[0].constraints));
    }

    // reset coordinate
    if (
      typeof updatedDoc.address1 === 'string' ||
      typeof updatedDoc.city === 'string' ||
      typeof updatedDoc.state === 'string'
    ) {
      doc.coordinate = null as any;
    }

    await this._updateContactEmailUser(
      (updatedDoc as unknown as UserInput).emailInputs,
      (updatedDoc as unknown as UserInput).contactInputs,
      doc.id,
    );

    // update company
    if (updatedDoc.company) {
      doc.companyId = (await this.createOrUpdateUserCompany(doc, updatedDoc.company as unknown as CompanyInput)).id;
    }

    // disable user
    if (
      updatedDoc.status &&
      updatedDoc.status !== previousStatus &&
      updatedDoc.status === UserConstant.StatusType.DISABLED
    ) {
      const relatedBusiness = await this.checkRelatedBusiness(doc);
      // if forceUpdate is not set & user is in some transactions => Error
      if (
        !(updatedDoc as unknown as UserInput).forceUpdate &&
        (relatedBusiness.appointments.length > 0 ||
          relatedBusiness.assignments.length > 0 ||
          relatedBusiness.transactions.length > 0)
      ) {
        throw new InternalServerErrorException(
          'Can not DISABLE user, because user is participating in some transaction (try to use forceUpdate)',
        );
      }
      // disable user & all relations
      await this.disableUser(doc, relatedBusiness);

      doc.backupStatus = previousStatus !== UserConstant.StatusType.DISABLED ? previousStatus : doc.backupStatus;
    }
    console.log(doc);
    return this.repository.save(doc as any) as any;
  }

  // update many
  public async updateMany(
    filterList: FindConditions<UserEntity>[],
    updatedDoc: DeepPartial<UserEntity>[],
  ): Promise<UserEntity[]> {
    const oldDocs = await this.repository.find({ where: filterList });

    if (oldDocs.length) {
      const newDocs = await Promise.all(
        oldDocs.map(async (doc) => {
          const keyList = Object.keys(filterList[0]).filter((key) => (doc as any)[key] !== undefined);
          const updatedDocIndex = filterList.findIndex((filter) =>
            keyList.every((key) => (doc as any)[key] && (doc as any)[key] === (filter as any)[key]),
          );
          Object.keys(updatedDoc[updatedDocIndex]).forEach((key) => {
            (doc as any)[key] = (updatedDoc as any)[updatedDocIndex][key];
          });

          // reset coordinate
          if (
            typeof updatedDoc[updatedDocIndex].address1 === 'string' ||
            typeof updatedDoc[updatedDocIndex].city === 'string' ||
            typeof updatedDoc[updatedDocIndex].state === 'string'
          ) {
            doc.coordinate = null as any;
          }

          const errors = await validate(doc);
          if (errors.length) {
            throw new BadRequestException(JSON.stringify(errors[0].constraints));
          }

          return doc;
        }),
      );

      return this.repository.save(newDocs as any) as any;
    }

    throw new InternalServerErrorException('records not found');
  }

  // find with page
  private async _findAndCount(options: FindManyOptions<UserEntity>, query?: string): Promise<[UserEntity[], number]> {
    const { order, where, take, skip } = options;
    const queryBuilder = this.userRepository.createQueryBuilder('user');
    let willJoinLocation = false;
    // order
    Object.keys(order || {}).forEach((key) => {
      if (key === 'name') {
        queryBuilder.orderBy("user.firstName || ' ' || user.lastName", (order as any)[key]);
        return;
      }
      queryBuilder.orderBy(`user.${key}`, (order as any)[key]);
    });
    // filter
    Object.keys(where || {}).forEach((key) => {
      const param = {};
      (param as any)[key] = (where as any)[key];
      // deal with multiple states
      if (key === 'state') {
        queryBuilder.andWhere('user.state In(:...state)', {
          state: (where as unknown as { state: string }).state.split(','),
        });
        return;
      }
      // deal with multiple location ids
      if (key === 'locationIds') {
        willJoinLocation = true;
        queryBuilder.andWhere('userLocation.location In(:...locationIds)', {
          locationIds: (where as unknown as { locationIds: string[] }).locationIds,
        });
        return;
      }
      // deal with multiple main location ids
      if (key === 'mainLocationIds') {
        queryBuilder.andWhere('user.mainLocation In(:...mainLocationIds)', {
          mainLocationIds: (where as unknown as { mainLocationIds: string[] }).mainLocationIds,
        });
        return;
      }
      if (key === 'sortAssignedTransaction') {
        if (!order || order?.createdAt) {
          queryBuilder
            .leftJoin('user.assignedTransactions', 'transaction', 'transaction.id = :transactionId', {
              transactionId: (where as any)[key] as string,
            })
            .orderBy('transaction.id', 'ASC')
            .addOrderBy("user.firstName || ' ' || user.lastName", 'ASC');
        }
        return;
      }
      if (key === 'sortAssignedSignatoryTransaction') {
        if (!order || order?.createdAt) {
          queryBuilder
            .leftJoin('user.assignedSignatoryAppointment', 'appointment', 'appointment.transaction = :transactionId', {
              transactionId: (where as any)[key] as string,
            })
            .orderBy('appointment.id', 'ASC')
            .addOrderBy('user.createdAt', 'DESC');
        }
        return;
      }
      if (key === 'sortDefaultSignatory') {
        if (!order || order?.createdAt) {
          queryBuilder
            .setParameter('currentUserId', (where as any)[key] as string)
            .addSelect('CASE WHEN(user.id = :currentUserId) THEN 0 ELSE 1 END', 'rank')
            .orderBy('rank');
        }
        return;
      }
      // other filters
      queryBuilder.andWhere(`user.${key} = :${key}`, param);
    });
    // take & skip
    if (typeof skip === 'number' && typeof take === 'number') {
      queryBuilder.offset(skip).limit(take);
    }
    // query
    if (query) {
      willJoinLocation = true;
      let extraQueries: any[] = [];
      if (isEmail(query)) {
        const emailQuery = query.toLowerCase();
        extraQueries = [
          {
            term: {
              email: emailQuery,
            },
          },
        ];
      }
      const combineFilterIds = await this.elsService.combineFilterIds(
        [UserEntity, CompanyEntity, LocationEntity],
        {},
        query,
        extraQueries,
      );
      const userQueryIds = combineFilterIds[UserEntity.elsIndex];
      const companyQueryIds = combineFilterIds[CompanyEntity.elsIndex];
      const locationQueryIds = combineFilterIds[LocationEntity.elsIndex];

      if (userQueryIds.length === 0 && companyQueryIds.length === 0 && locationQueryIds.length === 0) {
        // match nothing
        return [[], 0];
      }
      queryBuilder.andWhere(
        new Brackets((userQueryBuilder) => {
          if (userQueryIds.length > 0) {
            userQueryBuilder.orWhere('user.id IN (:...userQueryIds)', { userQueryIds });
          }
          if (companyQueryIds.length > 0) {
            userQueryBuilder.orWhere('user.company IN (:...companyQueryIds)', { companyQueryIds });
          }
          if (locationQueryIds.length > 0) {
            userQueryBuilder.orWhere('userLocation.location IN (:...locationQueryIds)', { locationQueryIds });
          }
        }),
      );
    }
    // join
    if (willJoinLocation) {
      queryBuilder.leftJoin('user.userToLocations', 'userLocation');
    }

    return queryBuilder.getManyAndCount();
  }

  public async findWithPagination(
    filter: FindManyOptions<UserEntity>,
    pageOptionsDto: PageOptionsDto,
    query = '',
  ): Promise<[UserEntity[], number]> {
    const user = getCurrentUser();
    const { order, ...restFilter } = filter;
    return this._findAndCount(
      {
        order,
        where: user!.role === RoleType.ADMIN ? restFilter : { company: user!.companyId, ...restFilter },
        take: pageOptionsDto.take,
        skip: pageOptionsDto.skip,
      },
      query,
    );
  }

  // find and count
  public findAndCount(filter: FindManyOptions<UserEntity>, query = ''): Promise<[UserEntity[], number]> {
    const { order, ...restFilter } = filter;
    return this._findAndCount(
      {
        order,
        where: restFilter,
      },
      query,
    );
  }

  // get notary for matching appointment invitation
  public async getNotary({
    address,
    coordinate,
    state,
    dateTime,
    query,
    duration = DEFAULT_TRANSACTION_APPOINTMENT_DURATION,
    requiredScanDoc,
  }: {
    pageOptionsDto?: PageOptionsDto;
    address?: string;
    coordinate?: number[];
    state?: string;
    dateTime?: string;
    query?: string;
    duration?: number;
    requiredScanDoc?: boolean;
    transactionId?: string;
  }): Promise<[UserEntity[], number]> {
    const currentUser = getCurrentUser();
    // get list notaries
    const filters: UserArgs = {
      role: RoleType.NOTARY,
      isVerified: true,
    };
    if (requiredScanDoc) {
      filters.ableScanDoc = true;
    }
    if (state) {
      filters.state = state;
    }
    // eslint-disable-next-line prefer-const
    let [notaries, count] = await this._findAndCount({ where: filters }, query);
    if (count === 0) {
      return [[], 0];
    }
    const availableNotaries: any[] = [];
    // get transaction for filter datetime
    if (dateTime) {
      const notaryIds = notaries.map((notary) => notary.id);
      //   console.log(notaryIds);
      const allAppointments = await this.appointmentService.find({ notary: In(notaryIds) });
      const allWorkdays = await this.workdayService.find({
        where: {
          user: In(notaryIds),
        },
        loadRelationIds: true,
      });
      const allWorktime = await this.worktimeService.find({
        where: {
          workday: In(allWorkdays.map((workday) => workday.id)),
        },
        loadRelationIds: true,
      });
      const notaryAppointments: AppointmentEntity[][] = [];
      const notaryAvailability: {
        workday: WorkdayEntity[];
        worktime: WorktimeEntity[];
      }[] = [];
      notaries.forEach((notary) => {
        const appointments: AppointmentEntity[] = [];
        allAppointments.forEach((appointment) => {
          if (appointment.notary === notary.id) {
            appointments.push(appointment);
          }
        });
        notaryAppointments.push(appointments);

        const availability: { workday: WorkdayEntity[]; worktime: WorktimeEntity[] } = { workday: [], worktime: [] };
        allWorkdays.forEach((workday) => {
          if (workday.user === notary.id) {
            availability.workday.push(workday);
            allWorktime.forEach((worktime) => {
              if (worktime.workday === workday.id) {
                availability.worktime.push(worktime);
              }
            });
          }
        });
        notaryAvailability.push(availability);
      });

      const appointmentTime = new Date(dateTime).getTime();
      notaryAppointments.forEach((appointments, ind) => {
        let isAvailable = true;
        appointments.forEach((appointment) => {
          try {
            const attendedStart = appointment.date.getTime();
            const attendedEnd = appointment.date.getTime() + appointment.duration * 1000;
            const appStart = appointmentTime;
            const appEnd = appointmentTime + duration * 1000;
            if (
              (appStart >= attendedStart && appStart <= attendedEnd) ||
              (appEnd >= attendedStart && appEnd <= attendedEnd)
            ) {
              isAvailable = false;
            }
            // eslint-disable-next-line no-empty
          } catch (err) {} // if any error occurred because json element -> ignore
        });
        if (
          isAvailable &&
          checkAvailability(
            notaryAvailability[ind].workday,
            notaryAvailability[ind].worktime,
            (notaries as any)[ind].availabilityTimezone,
            new Date(dateTime),
            duration,
          )
        ) {
          availableNotaries.push(notaries[ind]);
        }
      });
      notaries = notaries.map((n) => {
        n.isAvailable = availableNotaries.some((an) => an.id === n.id);
        return n;
      });
    }

    const isOnlyFilterAvailableNotary = !address && !Array.isArray(coordinate);
    if (isOnlyFilterAvailableNotary) {
      return [notaries, count];
    }

    const transactionCoordinate = Array.isArray(coordinate)
      ? coordinate
      : await getCoordinate(address || '', this._redisClient);

    // search location all notary && distance
    for (const [index, notary] of notaries.entries()) {
      if ((notary.address1 === null || notary.address1?.length === 0) && !Array.isArray(notary.coordinate)) {
        continue;
      }
      const notaryCoordinate = Array.isArray(notary.coordinate)
        ? notary.coordinate
        : await getCoordinate(formatAddress(notary), this._redisClient);
      if (notaryCoordinate) {
        const distance = await getDistance(notaryCoordinate, transactionCoordinate, this._redisClient);
        (notary as any).transactionDistance = distance;

        // filter notary base on their maximum travel distance for appointment
        if ((distance as any) > milesToMeters(notary.maximumDistance as any)) {
          notaries.splice(index, 1);
        }
      }
    }
    const sortedNotaries = sortDistanceAvailable(notaries);
    // return notaries if don't need to sort by favorite
    if (!currentUser) {
      return [sortedNotaries, count];
    }

    const favoredNotaries = await this._findFavoriteNotaries({ state, userId: currentUser.id });
    if (favoredNotaries.length === 0) {
      return [sortedNotaries, count];
    }
    return [sortNotaryByFavorite(sortedNotaries, favoredNotaries), count];
  }

  /**
   * check user company_id\
   * if company_id NOT NULL -> update company\
   * if company_id NULL -> create company
   * @param user UserEntity
   */
  async createOrUpdateUserCompany(user: UserEntity, company: CompanyInput): Promise<CompanyEntity> {
    if (user.companyId) {
      return this.companyService.update({ id: user.companyId }, company);
    }
    return this.companyService.create(company);
  }

  /**
   * get user's company entity
   * @param user UserEntity
   * @returns CompanyEntity
   */
  async getCompany(user: UserEntity): Promise<CompanyEntity> {
    return user.companyId ? this.companyService.findById(user.companyId) : (null as any);
  }

  async getInvoiceUser(
    filter: FindManyOptions<UserEntity>,
    pageOptionsDto?: PageOptionsDto,
    query?: string,
    hasBalance?: boolean,
  ): Promise<[UserEntity[], number]> {
    /* Checking input */
    const { order, id } = filter as UserArgs;

    // create data
    const queryResultData: IInvoiceUserQuerySQL = {};
    const queryCountData: IInvoiceUserQuerySQL = {};

    // select and count
    queryResultData.select = invoiceUserSubSQLs.select;
    queryCountData.count = invoiceUserSubSQLs.count;

    // filter id
    if (id) {
      queryResultData.filterId = queryCountData.filterId = invoiceUserSubSQLs.filterId(id);
    }

    // target is NOTARY
    queryResultData.notaryJoinAppointment = queryCountData.notaryJoinAppointment =
      invoiceUserSubSQLs.notaryJoinAppointment;

    // query user name
    if (query && query?.length > 0) {
      // ============== Search full text ============
      const combineFilterIds = await this.elsService.combineFilterIds(
        [UserEntity],
        id ? { [UserEntity.elsIndex]: [id] } : {},
        query,
      );
      const queryIds = combineFilterIds[UserEntity.elsIndex];
      if (queryIds.length === 0) {
        // match nothing
        return [[], 0];
      }
      queryResultData.query = queryCountData.query = invoiceUserSubSQLs.query(queryIds);
    }

    // has balance
    queryResultData.hasBalance = queryCountData.hasBalance = invoiceUserSubSQLs.hasBalance(hasBalance as any);

    // order
    if (order !== undefined) {
      let orderField = 'createdAt'; // default
      let orderValue = Order.ASC;
      Object.keys(order).forEach((field) => {
        orderField = field;
        orderValue = (order as any)[field];
      });
      queryResultData.order = invoiceUserSubSQLs.order(orderField, orderValue);
    }

    // take & skip
    queryResultData.take = invoiceUserSubSQLs.take(pageOptionsDto?.take as any);
    queryResultData.skip = invoiceUserSubSQLs.skip(pageOptionsDto?.skip as any);

    const queryResult = generateSQL(invoiceUserBaseSQL, queryResultData);
    const queryCount = generateSQL(invoiceUserBaseSQL, queryCountData);

    // results
    const results = await this.repository.query(queryResult);
    // count
    const count = (await this.repository.query(queryCount))[0].cnt;

    // transform
    const users = results.map((result: any) => {
      const e = plainToInstance(UserEntity, result);

      // assign other params
      e.total = parseInt(result.total || '0', 10);
      e.paid = parseInt(result.paid || '0', 10);
      e.balance = parseInt(result.balance || '0', 10);
      e.appointmentCount = parseInt(result.appointmentCount || '0', 10);

      return e;
    });
    return [users, count];
  }

  // only find notary
  async getUserServiceTransType(
    pageOptionsDto: PageOptionsDto,
    transactionType: string,
    status?: UserConstant.StatusType,
    query?: string,
  ): Promise<[UserEntity[], number]> {
    const queryBuilder = this.userRepository.createQueryBuilder('user');

    queryBuilder
      .leftJoinAndSelect('user.priceSettings', 'priceSetting', 'priceSetting.transactionType = :transactionTypeId', {
        transactionTypeId: transactionType,
      })
      .orderBy('priceSetting.id', 'ASC');

    queryBuilder.where('user.role = :role', {
      role: RoleType.NOTARY,
    });

    if (query && query?.length > 0) {
      // ============== Search full text ============
      const combineFilterIds = await this.elsService.combineFilterIds([UserEntity], {}, query);
      const idsFilter = combineFilterIds[UserEntity.elsIndex];
      if (idsFilter.length === 0) {
        // match nothing
        return [[], 0];
      }

      if (idsFilter.length > 1) {
        queryBuilder.andWhere('user.id IN(:...idsFilter)', { idsFilter });
      } else {
        queryBuilder.andWhere('user.id = :idFilter', { idFilter: idsFilter[0] });
      }
    }

    if (status) {
      queryBuilder.andWhere('user.status = :status', {
        status,
      });
    }

    if (pageOptionsDto) {
      queryBuilder.take(pageOptionsDto.take);
      queryBuilder.skip(pageOptionsDto.skip);
    }

    return [await queryBuilder.getMany(), await queryBuilder.getCount()];
  }

  /**
   * - Check user's related business (transactions, appointments (exclude completed), assignments) when need to disable user
   * - Don't care about invoices because only approved appointments will be kept which generated invoices
   * @param user UserEntity
   * }
   */
  async checkRelatedBusiness(user: UserEntity): Promise<{
    transactions: TransactionEntity[];
    appointments: AppointmentEntity[];
    assignments: AssignmentEntity[];
  }> {
    const ret: {
      transactions: TransactionEntity[];
      appointments: AppointmentEntity[];
      assignments: AssignmentEntity[];
    } = {
      transactions: [],
      appointments: [],
      assignments: [],
    };
    // Notary & Client will have different relations to business
    if (user.role === UserConstant.RoleType.CLIENT) {
      // only find transactions that hasn't been cancelled or closed
      ret.transactions = await this.transactionService.find({
        createdBy: user.id,
        status: Not(In([TransactionStatusEnum.CANCELLED, TransactionStatusEnum.CLOSED])),
      });
      const { assignedTransactions } = await this.findById(user.id, { relations: ['assignedTransactions'] });
      ret.transactions = [...ret.transactions, ...assignedTransactions];
      // only find appointments that hasn't been completed, and avoid cancelled
      if (ret.transactions.length > 0) {
        ret.appointments = await this.appointmentService.find({
          transaction: In(ret.transactions.map((t) => t.id)),
          status: Not(In([AppointmentStatus.COMPLETED, AppointmentStatus.CANCELLED])),
        });
      }
      // find assignments relate to appointments
      if (ret.appointments.length > 0) {
        ret.assignments = await this.assignmentService.find({ appointment: In(ret.appointments.map((a) => a.id)) });
      }
    }
    if (user.role === UserConstant.RoleType.NOTARY) {
      // find appointments that haven't completed yet, and avoid cancelled
      ret.appointments = await this.appointmentService.find({
        notary: user.id, // this mean notary approved this appointment
        status: Not(In([AppointmentStatus.COMPLETED, AppointmentStatus.CANCELLED])), // ignore completed or cancelled apps
      });
      // find assigned invitations
      ret.assignments = await this.assignmentService.find({
        notary: user.id,
        status: Not(AssignmentStatus.APPROVED), // ignore approved assignment
      });
    }
    return ret;
  }

  async disableUser(
    user: UserEntity,
    relatedBusiness: {
      transactions: TransactionEntity[];
      appointments: AppointmentEntity[];
      assignments: AssignmentEntity[];
    },
    updateStatus = false,
  ): Promise<void> {
    if (user.role !== UserConstant.RoleType.CLIENT && user.role !== UserConstant.RoleType.NOTARY) {
      throw new BadRequestException('Only disable CLIENT or NOTARY');
    }

    // CLIENT
    if (user.role === UserConstant.RoleType.CLIENT) {
      if (relatedBusiness.appointments.length > 0) {
        // cancel appointments
        await this.appointmentService.updateManyEntityOneCondition(
          { id: In(relatedBusiness.appointments.map((a) => a.id)) },
          { status: AppointmentStatus.CANCELLED },
        );
      }

      if (relatedBusiness.assignments.length > 0) {
        // reject assignments (approved assignments will be kept)
        await this.assignmentService.updateManyEntityOneCondition(
          { id: In(relatedBusiness.assignments.map((a) => a.id)), status: Not(AssignmentStatus.APPROVED) },
          { status: AssignmentStatus.REJECTED },
        );
      }

      if (relatedBusiness.transactions.length > 0) {
        // only transaction that have completed appointments will be kept, rest will be cancel
        const findTasks: Promise<AppointmentEntity[]>[] = [];
        // find out all completed appointments
        relatedBusiness.transactions.forEach((trans) => {
          findTasks.push(this.appointmentService.find({ status: AppointmentStatus.COMPLETED, transaction: trans.id }));
        });
        const appointments = await Promise.all(findTasks);
        // cancel transaction
        const cancelledTransIds: string[] = [];
        relatedBusiness.transactions.forEach((trans, ind) => {
          if (appointments[ind].length === 0) {
            // this transaction has no completed appointments
            cancelledTransIds.push(trans.id);
          }
        });
        await this.transactionService.updateManyEntityOneCondition(
          { id: In(cancelledTransIds) },
          { status: TransactionStatusEnum.CANCELLED },
        );
      }
    }

    // NOTARY
    if (user.role === UserConstant.RoleType.NOTARY) {
      if (relatedBusiness.appointments.length > 0) {
        // cancel appointments
        await this.appointmentService.updateManyEntityOneCondition(
          { id: In(relatedBusiness.appointments.map((a) => a.id)) },
          { status: AppointmentStatus.CANCELLED },
        );
      }
      if (relatedBusiness.assignments.length > 0) {
        // reject assignments
        await this.assignmentService.updateManyEntityOneCondition(
          { id: In(relatedBusiness.assignments.map((a) => a.id)) },
          { status: AssignmentStatus.REJECTED },
        );
      }
    }

    // notify
    this.notificationService.create({
      link: '/',
      receiver: user.id,
      title: 'Account disabled',
      description: 'Your account has been disabled',
    });
    // email
    void this.sparkpostService.send(
      USER.DISABLE,
      user.email,
      {
        username: user.email || user.firstName,
      },
      EmailCategories.PROFILE,
      user.emailDisable,
    );

    if (updateStatus) {
      await this.userRepository.update(user.id, {
        status: UserConstant.StatusType.DISABLED,
        backupStatus: UserConstant.StatusType.DISABLED !== user.status ? user.status : user.backupStatus,
      });
    }
  }

  async enableUser(user: UserEntity): Promise<UserEntity> {
    if (user.status !== UserConstant.StatusType.DISABLED) {
      throw new BadRequestException('User is not DISABLED');
    }
    const status = user.backupStatus || UserConstant.StatusType.SENT;
    await this.userRepository.update(user.id, { status });
    user.status = status;

    // notify
    this.notificationService.create({
      link: '/',
      receiver: user.id,
      title: 'Account enabled',
      description: 'Your account has been enabled',
    });
    // email
    void this.sparkpostService.send(
      USER.ENABLE,
      user.email,
      {
        username: user.email || user.firstName,
      },
      EmailCategories.PROFILE,
      user.emailDisable,
    );

    return user;
  }

  async isAssignedTransaction(user: UserEntity, transactionId: string): Promise<boolean> {
    const transactions = (await this.findById(user.id, { relations: ['assignedTransactions'] })).assignedTransactions;
    return transactions.some((transaction) => transaction.id === transactionId);
  }

  private async _findFavoriteNotaries({ userId, state }: { userId: string; state?: string }): Promise<UserEntity[]> {
    // Find notaries for Admin
    // if (transactionId && isAdmin) {
    //   const currentTransaction = await this.transactionService.findOne(
    //     {
    //       id: transactionId,
    //     },
    //     { relations: ['assigners'] },
    //   );
    //   if (!currentTransaction) {
    //     return [];
    //   }
    //   const assignerIds = currentTransaction.assigners?.map((assigner) => assigner.id);
    //   userFavorite = await this._userFavoriteService
    //     .createQueryBuilder('userFavorites')
    //     .innerJoinAndSelect('userFavorites.favoredUser', 'favoredUser', 'favoredUser.role =:role', {
    //       role: RoleType.NOTARY,
    //     })
    //     .where('userFavorites.user IN(:...userIds)', { userIds: assignerIds || [] })
    //     .andWhere('favoredUser.state = :state', { state })
    //     .getMany();
    // }
    const userFavorite = await this._userFavoriteService
      .createQueryBuilder('userFavorites')
      .innerJoinAndSelect('userFavorites.favoredUser', 'favoredUser', 'favoredUser.role =:role', {
        role: RoleType.NOTARY,
      })
      .where('userFavorites.user = :userId', { userId })
      .andWhere('favoredUser.state = :state', { state })
      .getMany();
    return userFavorite.map((favoredNotary) => favoredNotary.favoredUser as unknown as UserEntity);
  }

  async checkIsAssignedSignatoryAppointment(user: UserEntity, appointmentId: string): Promise<boolean> {
    const appointments = (await this.findById(user.id, { relations: ['assignedSignatoryAppointment'] }))
      .assignedSignatoryAppointment;
    return appointments.some((appointment) => appointment.id === appointmentId);
  }

  public async getSignatories(
    filter: FindManyOptions<UserEntity>,
    pageOptionsDto: PageOptionsDto,
    query = '',
  ): Promise<[UserEntity[], number]> {
    const { order, ...restFilter } = filter;

    return this._findAndCount(
      {
        order,
        where: { ...restFilter, role: RoleType.SIGNATORY },
        take: pageOptionsDto.take,
        skip: pageOptionsDto.skip,
      },
      query,
    );
  }

  async findAndCountMatchedNotaries({
    state,
    dateTime,
    query,
    requiredScanDoc,
    duration,
    transactionId,
    currentUser,
    address,
    coordinate,
  }: {
    pageOptionsDto?: PageOptionsDto;
    address?: string;
    coordinate?: number[];
    state?: string;
    dateTime?: string;
    query?: string;
    duration?: number;
    requiredScanDoc?: boolean;
    transactionId?: string;
    currentUser?: UserEntity;
  }): Promise<[UserEntity[], number]> {
    const userQueryBuilder = this.createQueryBuilder('user').select([
      'user.id',
      'user.firstName',
      'user.lastName',
      'user.email',
      'user.status',
    ]);
    userQueryBuilder
      .where('user.role = :role', { role: RoleType.NOTARY })
      .andWhere('user.isVerified = :isVerified', { isVerified: true });

    if (requiredScanDoc) {
      userQueryBuilder.andWhere('user.ableScanDoc = :ableScanDoc', { ableScanDoc: true });
    }
    if (state) {
      userQueryBuilder.andWhere('user.state = :state', { state });
    }
    //  Filter by search
    if (query) {
      // Query user ids by searching elasticsearch first
      const notaryResult = await this.elsService.combineFilterIds([UserEntity], {}, query);
      const notaryIds = notaryResult[UserEntity.elsIndex];

      const isNotaryNotMatched = notaryIds.length === 0;
      if (isNotaryNotMatched) {
        return [[], 0];
      }
      userQueryBuilder.andWhere('user.id In(:...notaryIds)', { notaryIds });
    }
    // Filter variable notaries
    if (dateTime && duration) {
      userQueryBuilder.leftJoin('user.appointments', 'appointment');

      const isoDateTime = moment(dateTime).format(ISO_DATE_FORMAT);
      userQueryBuilder.setParameter('attendedDateTime', isoDateTime);
      const startedAppointmentDateTime = "TO_TIMESTAMP(:attendedDateTime, 'YYYY-MM-DD HH24:MI:SS')";
      const endAppointmentDateTime = `${startedAppointmentDateTime} + interval '1 second' * :duration`;

      const overlappedAppointmentQuery = this.appointmentService
        .createQueryBuilder('appointment')
        .select('appointment.id')
        .where('appointment.notary = user.id')
        .andWhere(
          new Brackets((queryBuilder) => {
            queryBuilder.where('appointment.status = :status');
            queryBuilder.andWhere(
              new Brackets((dateTimeQueryBuilder) => {
                dateTimeQueryBuilder.where(`(appointment.date >= ${endAppointmentDateTime}
                    AND appointment.date <= ${startedAppointmentDateTime})`);
                dateTimeQueryBuilder.orWhere(`
                    (appointment.date + interval '1 second' * appointment.duration >= ${startedAppointmentDateTime} AND 
                    appointment.date <= ${endAppointmentDateTime})
                    `);
              }),
            );
          }),
        )
        .getQuery();
      userQueryBuilder.andWhere(
        new Brackets((queryBuilder) => {
          // In case: notary has not been assigned to any appointments
          queryBuilder.where('appointment.id IS NULL');
          // In case: notary has been processing an other appointment,that overlaps with current appointment
          queryBuilder.orWhere(`NOT EXISTS (${overlappedAppointmentQuery})`, {
            duration,
            status: AppointmentStatus.APPROVED,
          });
          // In case: current appointment is the appointment that notary's processing
          queryBuilder.orWhere(
            new Brackets((appointmentQueryBuilder) => {
              appointmentQueryBuilder.where('appointment.notary = user.id');
              appointmentQueryBuilder.andWhere(
                new Brackets((qb) => {
                  qb.where('appointment.transaction = :transactionId', { transactionId });
                  // in case: signatory appointment does not belong to any transaction
                  qb.orWhere('appointment.signatoryTransactionType IS NOT NULL');
                }),
              );
              appointmentQueryBuilder.andWhere(`appointment.date = ${startedAppointmentDateTime}`);
              appointmentQueryBuilder.andWhere('appointment.status IN(:...statuses)', {
                statuses: [AppointmentStatus.APPROVED, AppointmentStatus.COMPLETED],
              });
            }),
          );
        }),
      );
      // Filter the work day and work time of notary that are matched with appointment date time
      userQueryBuilder.innerJoin(
        'user.availability',
        'workday',
        `workday.day = TRIM(TO_CHAR((${startedAppointmentDateTime}) AT TIME ZONE user.availabilityTimezone,'DAY'))::workdays_day_enum
          AND workday.availability = TRUE`,
      );
      const matchedNotaryWorkTimeQuery = this.worktimeService
        .createQueryBuilder('worktime')
        .where('worktime.workday = workday.id')
        .andWhere(
          new Brackets((queryBuilder) => {
            const workTimeFormat = 'HH24MI';
            queryBuilder.where(
              `worktime.from <= TO_CHAR((${startedAppointmentDateTime}) AT TIME ZONE user.availabilityTimezone, '${workTimeFormat}')`,
            );
            queryBuilder.andWhere(
              `worktime.to >= TO_CHAR((${endAppointmentDateTime}) AT TIME ZONE user.availabilityTimezone, '${workTimeFormat}')`,
            );
          }),
        )
        .getQuery();
      userQueryBuilder.andWhere(`EXISTS (${matchedNotaryWorkTimeQuery})`);
    }

    const [notaries, count] = await userQueryBuilder.getManyAndCount();

    // Get favored notaries of current user
    let favoredNotaries: UserEntity[] = [];
    if (currentUser) {
      favoredNotaries = await this._findFavoriteNotaries({ state, userId: currentUser.id });
    }

    const isNotSortByDistance = !address && !Array.isArray(coordinate);
    if (isNotSortByDistance) {
      const favoredSortedNotaries = sortNotaryByFavorite(notaries, favoredNotaries);
      favoredSortedNotaries.forEach((favoredNotary) => (favoredNotary.isAvailable = true));
      return [favoredSortedNotaries, count];
    }

    // Get notary distance to appointment
    const appointmentCoordinate = Array.isArray(coordinate)
      ? coordinate
      : await getCoordinate(address || '', this._redisClient);

    for (const [index, notary] of notaries.entries()) {
      if (!notary.address1 && !Array.isArray(notary.coordinate)) {
        continue;
      }
      const notaryCoordinate = Array.isArray(notary.coordinate)
        ? notary.coordinate
        : await getCoordinate(formatAddress(notary), this._redisClient);
      if (!notaryCoordinate) {
        continue;
      }
      const distance = await getDistance(notaryCoordinate, appointmentCoordinate, this._redisClient);
      (notary as any).transactionDistance = distance; // meters
      notary.isAvailable = true;
      // filter notary base on their maximum travel distance for appointment
      const isOverMaximumDistance = distance && distance > milesToMeters(notary.maximumDistance as any);
      if (isOverMaximumDistance) {
        notaries.splice(index, 1);
      }
    }
    // Favored Notaries come first and then sorts notary by distance
    const sortedNotaries = notaries.sort((notaryA, notaryB) => {
      const isFavoredNotaryA = favoredNotaries.some((favoredNotary) => favoredNotary.id === notaryA.id);
      const isFavoredNotaryB = favoredNotaries.some((favoredNotary) => favoredNotary.id === notaryB.id);

      if (isFavoredNotaryA && !isFavoredNotaryB) {
        return -1;
      }
      if (!isFavoredNotaryA && isFavoredNotaryB) {
        return 1;
      }
      const distanceA = notaryA.transactionDistance ?? Number.MAX_SAFE_INTEGER;
      const distanceB = notaryB.transactionDistance ?? Number.MAX_SAFE_INTEGER;
      return distanceA - distanceB;
    });
    return [sortedNotaries, sortedNotaries.length];
  }

  checkGetNotaryPermission(): void {
    const user = getCurrentUser();
    const invalidRoles = [RoleType.NOTARY];
    if (invalidRoles.includes(user?.role as any)) {
      throw new Error(CommonException.PERMISSION_DENIED);
    }
  }

  async getLoaderUsersByIds(userIds: string[]): Promise<UserEntity[]> {
    const users = await this.find({ id: In(userIds) });

    return userIds.map((id) => users.find((user) => user.id === id) || null) as any;
  }

  async getLoaderAssignersByTransactionIds(transactionIds: string[]): Promise<UserEntity[][]> {
    const assigners = await this.createQueryBuilder()
      .addSelect(['transaction.id'])
      .leftJoin(`${this.entityAlias}.assignedTransactions`, 'transaction')
      .where('transaction.id IN (:...transactionIds)', { transactionIds })
      .getMany();

    const assignerMap = new Map<string, UserEntity[]>();
    transactionIds.forEach((id) => assignerMap.set(id, []));

    // Populate the map with groups
    assigners.forEach((assigner) => {
      assigner.assignedTransactions.forEach((transaction) => {
        if (assignerMap.has(transaction.id)) {
          (assignerMap as any).get(transaction.id).push(assigner);
        }
      });
    });

    return transactionIds.map((id) => assignerMap.get(id)) as any;
  }

  async validateAndGetSignatories(signatoryIds: string[]): Promise<UserEntity[]> {
    const signatories = await this.find({
      id: In(signatoryIds),
      role: RoleType.SIGNATORY,
    });

    const isInValidSignatories = signatories.length !== signatoryIds.length;
    if (isInValidSignatories) {
      throw new BadRequestException(generateException('Signatories', CommonException.ARE_NOT_VALID));
    }

    return signatories;
  }

  async getSignatoriesByTransactionIds(transactionIds: string[]): Promise<UserEntity[][]> {
    const { entityAlias } = this.transactionService;

    const transactions = await this.transactionService
      .createQueryBuilder()
      .select([`${entityAlias}.id`])
      .where(`${entityAlias}.id IN(:...transactionIds)`, { transactionIds })
      .innerJoinAndSelect(`${entityAlias}.signatories`, 'signatory')
      .getMany();

    return transactionIds.map(
      (transactionId) => transactions.find((transaction) => transaction.id === transactionId)?.signatories || [],
    );
  }

  async getAppointmentSignatoriesByTransactionIds(transactionIds: string[]): Promise<UserEntity[][]> {
    const { entityAlias } = this.appointmentService;

    const appointments = await this.appointmentService
      .createQueryBuilder()
      .select([`${entityAlias}.id`, `${entityAlias}.transaction`])
      .innerJoin(`${entityAlias}.transaction`, 'transaction', 'transaction.id IN(:...transactionIds)', {
        transactionIds,
      })
      .innerJoinAndSelect(`${entityAlias}.signatories`, 'signatory')
      .getMany();

    return transactionIds.map(
      (transactionId) =>
        appointments.find((appointment) => appointment.transaction === transactionId)?.signatories || [],
    );
  }

  createLoader() {
    return {
      getByIds: new DataLoader((userIds: string[]) => this.getLoaderUsersByIds(userIds)),
      getAssignersByTransactionIds: new DataLoader((transactionIds: string[]) =>
        this.getLoaderAssignersByTransactionIds(transactionIds),
      ),
      getSignatoriesByTransactionIds: new DataLoader((transactionIds: string[]) =>
        this.getSignatoriesByTransactionIds(transactionIds),
      ),
      getAppointmentSignatoriesByTransactionIds: new DataLoader((transactionIds: string[]) =>
        this.getAppointmentSignatoriesByTransactionIds(transactionIds),
      ),
      resolverNotary: new DataLoader(async (notariesIds: string[]) => {
        const result = await this.userRepository.findByIds(notariesIds);
        const resultGroupBy = keyBy(result, 'id');
        return notariesIds.map((notaryId) => {
          return resultGroupBy[notaryId];
        });
      }),
      acceptedManyNotary: new DataLoader(async (appointmentIds: string[]) => {
        const query = this.userRepository
          .createQueryBuilder('user')
          .select(['user', 'assignment'])
          .innerJoin('user.assignments', 'assignment')
          .where('assignment.status = :status', { status: AssignmentStatus.APPROVED })
          .andWhere('assignment.appointment IN (:...appointmentIds)', { appointmentIds });
        // console.log(await query.getSql());
        const result = await query.getMany();
        const resultGroupBy = keyBy(result, 'assignments.0.appointment');
        return appointmentIds.map((appointmentId) => {
          return resultGroupBy[appointmentId];
        });
      }),
    };
  }
}
