import AbstractResolverFactory from '@common/abstract.resolver';
import { DocumentConstant, OrderConstant } from '@common/constants';
import { AppointmentDocumentStatus, AppointmentStatus } from '@common/constants/appointment.constant';
import { PageOptionsDto } from '@common/dto/PageOptionsDto';
import { CommonException } from '@common/errors';
import { generateException } from '@common/utils/error.utils';
import { getCurrentUser } from '@common/utils/request-context';
import AssignmentEntity from '@modules/assignment/assignment.entity';
import AssignmentService from '@modules/assignment/assignment.service';
import ChatRoomEntity from '@modules/chatRoom/chatRoom.entity';
import DocumentEntity from '@modules/document/document.entity';
import DocumentService from '@modules/document/document.service';
import DocumentDto from '@modules/document/dto/DocumentDto';
import FileDto from '@modules/file/dto/FileDto';
import FileEntity from '@modules/file/file.entity';
import FileService from '@modules/file/file.service';
import NotaryUploadDocumentService from '@modules/notaryUploadDocument/notaryUploadDocument.service';
import PriceEntity from '@modules/price/price.entity';
import PriceService from '@modules/price/price.service';
import TransactionEntity from '@modules/transaction/transaction.entity';
import TransactionTypeEntity from '@modules/transactionType/transactionType.entity';
import { UserEntity } from '@modules/user/user.entity';
import { UserRatingEntity } from '@modules/userRating/userRating.entity';
import { UserRatingService } from '@modules/userRating/userRating.service';
import { InternalServerErrorException } from '@nestjs/common';
import { Args, Mutation, Parent, Query, ResolveField, Resolver } from '@nestjs/graphql';
import { InjectRepository } from '@nestjs/typeorm';
import omit from 'lodash/omit';
import { DeepPartial, FindConditions, FindManyOptions, In, Repository } from 'typeorm';

import AppointmentEntity from './appointment.entity';
import AppointmentService from './appointment.service';
import AppointmentArgs from './dto/AppointmentArgs';
import AppointmentDto from './dto/AppointmentDto';
import AppointmentInput from './dto/AppointmentInput';
import { CreateAppointmentInput } from './dto/create-appointment.input';
import { PaginateAppointment } from './dto/PaginateAppointment';
import { UpdateAppointmentInput } from './dto/update-appointment.input';

const abstractResolver = AbstractResolverFactory(AppointmentEntity, AppointmentArgs, AppointmentInput);
@Resolver(() => AppointmentEntity)
export default class AppointmentResolver extends abstractResolver {
  constructor(
    private readonly _appointmentService: AppointmentService,
    public readonly documentService: DocumentService,
    public readonly fileService: FileService,

    private readonly _notaryUploadDocumentService: NotaryUploadDocumentService,
    private readonly _priceService: PriceService,

    //

    private readonly _assignmentService: AssignmentService,

    @InjectRepository(TransactionEntity)
    private readonly _transactionRepository: Repository<TransactionEntity>,
    private readonly _userRatingService: UserRatingService,
    @InjectRepository(TransactionTypeEntity)
    private readonly _transactionTypeRepository: Repository<TransactionTypeEntity>,
  ) {
    super(_appointmentService);
  }

  //TODO: refactor this method and also inside the service
  @Query(() => PaginateAppointment, { name: `find${AppointmentEntity.name}` })
  async findWithPagination(
    @Args({ type: () => AppointmentArgs }) filter: FindManyOptions<AppointmentEntity>,
    @Args({ name: 'pagination', nullable: true }) pageOptionsDto?: PageOptionsDto,
    @Args({ name: 'query', nullable: true }) query?: string,
  ) {
    // console.log(fieldsMap(info!));

    pageOptionsDto = pageOptionsDto || new PageOptionsDto();
    const [data, count] = await this._appointmentService.findWithPagination(
      omit(filter, ['pagination', 'query']),
      pageOptionsDto,
      query,
    );

    return new PaginateAppointment(data, {
      itemCount: count,
      pageOptions: pageOptionsDto,
    });
  }

  @ResolveField(() => UserEntity, { nullable: true })
  async notary(@Parent() appointment: AppointmentEntity) {
    return this._assignmentService.acceptedNotary(appointment.id);
  }

  @ResolveField(() => [AssignmentEntity], { nullable: true })
  async assignments(@Parent() appointment: AppointmentEntity) {
    return this._assignmentService.getValidAssignments(appointment.id);
  }

  @ResolveField(() => TransactionEntity, { nullable: true })
  async transaction(@Parent() appointment: AppointmentEntity) {
    if (appointment.transaction) {
      return this._transactionRepository.findOne(appointment.transaction);
    }
  }

  @ResolveField(() => TransactionTypeEntity, { nullable: true })
  async signatoryTransactionType(@Parent() appointment: AppointmentEntity) {
    if (appointment.signatoryTransactionType) {
      return this._transactionTypeRepository.findOne(appointment.signatoryTransactionType);
    }
  }

  @ResolveField(() => ChatRoomEntity, { nullable: true })
  async chatRoom(@Parent() appointment: AppointmentEntity) {
    return (await this._appointmentService.findById(appointment.id, { relations: ['chatRoom'] }))?.chatRoom;
  }

  @ResolveField(() => [UserRatingEntity], { nullable: true })
  async ratings(@Parent() appointment: AppointmentEntity) {
    return this._userRatingService.find({ appointment: appointment.id });
  }

  @ResolveField(() => [UserEntity], { nullable: true })
  async assignedSignatories(@Parent() appointment: AppointmentEntity) {
    const currentAppointment = await this._appointmentService.findOne(
      { id: appointment.id },
      { relations: ['signatories'] },
    );
    return currentAppointment.signatories;
  }

  @ResolveField(() => PriceEntity)
  async price(@Parent() appointment: AppointmentEntity) {
    const currentAppointment = await this._appointmentService.findOne({ id: appointment.id }, { relations: ['price'] });
    return currentAppointment.price;
  }
  ///

  // @ResolveField(() => UserEntity, { nullable: true })
  // async notary(@Parent() appointment: AppointmentEntity, @Loaders() loaders: IDataLoaders) {
  //   return loaders.user.acceptedManyNotary.load(appointment.id);
  // }

  // @ResolveField(() => [AssignmentEntity], { nullable: true })
  // async assignments(@Parent() appointment: AppointmentEntity, @Loaders() loaders: IDataLoaders) {
  //   return loaders.assignment.getValidAssignments.load(appointment.id);
  // }

  // @ResolveField(() => TransactionEntity, { nullable: true })
  // async transaction(@Parent() appointment: AppointmentEntity, @Loaders() loaders: IDataLoaders) {
  //   if (appointment.transaction) {
  //     return loaders.transaction.resolveFieldTransaction.load(appointment.transaction);
  //   }
  // }

  // @ResolveField(() => TransactionTypeEntity, { nullable: true })
  // async signatoryTransactionType(@Parent() appointment: AppointmentEntity, @Loaders() loaders: IDataLoaders) {
  //   if (appointment.signatoryTransactionType) {
  //     return loaders.transactionType.resolverSignatoryTransactionType.load(appointment.signatoryTransactionType);
  //   }
  // }

  // @ResolveField(() => ChatRoomEntity, { nullable: true })
  // async chatRoom(@Parent() appointment: AppointmentEntity) {
  //   return (await this._appointmentService.findById(appointment.id, { relations: ['chatRoom'] }))
  //     ?.chatRoom as ChatRoomEntity;
  // }

  // @ResolveField(() => [UserRatingEntity], { nullable: true })
  // async ratings(@Parent() appointment: AppointmentEntity, @Loaders() loaders: IDataLoaders) {
  //   return loaders.userRating.resolverRatings.load(appointment.id);
  // }

  // @ResolveField(() => [UserEntity], { nullable: true })
  // async assignedSignatories(@Parent() appointment: AppointmentEntity, @Loaders() loaders: IDataLoaders) {
  //   return loaders.appointment.resolverAssignedSignatories.load(appointment.id);
  // }

  // @ResolveField(() => PriceEntity)
  // async price(@Parent() appointment: AppointmentEntity, @Loaders() loaders: IDataLoaders) {
  //   return loaders.appointment.resolverPrice.load(appointment.id);
  // }

  @Mutation(() => AppointmentEntity, { name: 'createAppointment', nullable: true })
  async add(@Args('input') input: CreateAppointmentInput): Promise<AppointmentEntity> {
    return this._appointmentService.add(input);
  }

  @Mutation(() => AppointmentEntity, { name: 'updateAppointment' })
  async edit(@Args('input') input: UpdateAppointmentInput): Promise<AppointmentEntity> {
    return this._appointmentService.edit(input);
  }

  @Mutation(() => [AppointmentEntity], { name: 'createManyAppointmentEntity', nullable: true })
  createMany(
    @Args('doc', { type: () => [AppointmentInput] }) _doc: DeepPartial<AppointmentInput[]>,
  ): Promise<AppointmentDto[]> {
    return null as unknown as any;
  }

  @Query(() => PaginateAppointment, {
    name: 'findAppointmentEntityWithDistance',
    deprecationReason: `Use find${AppointmentEntity.name} instead`,
  })
  async findWithPaginationDistance(
    @Args({ type: () => AppointmentArgs }) filter: AppointmentArgs,
    @Args({ name: 'pagination', nullable: true }) pageOptionsDto?: PageOptionsDto,
    @Args({ name: 'query', nullable: true }) query?: string,
  ): Promise<PaginateAppointment> {
    pageOptionsDto = pageOptionsDto || new PageOptionsDto();

    const filterWithDistance = omit({ ...filter, withDistance: true }, [
      'pagination',
      'query',
    ]) as unknown as FindManyOptions<AppointmentEntity>;
    const [data, count] = await this._appointmentService.findWithPagination(filterWithDistance, pageOptionsDto, query);

    return new PaginateAppointment(data, {
      itemCount: count,
      pageOptions: pageOptionsDto,
    });
  }

  @ResolveField(() => [FileEntity], { nullable: true }) // get files from 'common' document
  async files(@Parent() appointment: AppointmentEntity) {
    const app = await this._appointmentService.findById(appointment.id, { relations: ['files'] });
    const files =
      app.files?.length > 0
        ? (
            await this.fileService.find({
              where: { id: In(app.files.map((f) => f.id)) },
              relations: ['document'],
            })
          ).filter((f) => (f.document as unknown as DocumentEntity)?.subType === DocumentConstant.SubType.COMMON)
        : [];
    return files;
  }

  @ResolveField(() => [FileEntity], { nullable: true })
  async scannedFiles(@Parent() appointment: AppointmentEntity): Promise<FileDto[]> {
    const notaryUploadDocument = await this._notaryUploadDocumentService.findOneLatest(
      {
        appointment: appointment.id,
      },
      {
        relations: ['file', 'feedbacks'],
      },
    );
    return notaryUploadDocument?.file ? [notaryUploadDocument?.file] : [];
  }

  @ResolveField(() => [FileEntity], { nullable: true })
  async uploadedFiles(@Parent() appointment: AppointmentEntity): Promise<FileDto[]> {
    const notaryUploadDocument = await this._notaryUploadDocumentService.findOneLatest(
      {
        appointment: appointment.id,
        version: null as any,
      },
      {
        order: {
          createdAt: OrderConstant.DESC,
        },
        relations: ['file', 'feedbacks'],
      },
    );
    return notaryUploadDocument?.file ? [notaryUploadDocument?.file] : [];
  }

  @ResolveField(() => [FileEntity], { nullable: true }) // get files from 'label' document
  async labelFiles(@Parent() appointment: AppointmentEntity) {
    const app = await this._appointmentService.findById(appointment.id, { relations: ['files'] });
    const files =
      app.files?.length > 0
        ? (
            await this.fileService.find({
              where: { id: In(app.files.map((f) => f.id)) },
              relations: ['document'],
            })
          ).filter(
            (f) => (f.document as unknown as DocumentEntity)?.subType === DocumentConstant.SubType.SHIPPING_LABEL,
          )
        : [];
    return files;
  }

  @ResolveField(() => PriceEntity, { nullable: true })
  async mainPrice(@Parent() appointment: AppointmentEntity) {
    return this._priceService.getAppointmentPrice(appointment);
  }

  //TODO: Handle logic of document versioning, auto-assigning, and appointment status changes separately
  @Mutation(() => AppointmentEntity, {
    name: 'updateAppointmentEntity',
    deprecationReason: 'Use updateAppointment instead',
  })
  async update(
    @Args('filter', { type: () => AppointmentInput }) filter: FindConditions<AppointmentEntity>,
    @Args('updatedDoc', { type: () => AppointmentInput }) updatedDoc: DeepPartial<AppointmentEntity>,
  ): Promise<AppointmentDto> {
    try {
      if (updatedDoc.status === AppointmentStatus.COMPLETED) {
        await this._appointmentService.checkMarkCompleteAppointment(filter);
      }
      // Marking returned document as version or increasing its version and removing previous non-version returned document
      const existingAppointment = await this._appointmentService.findOne(filter);
      if (!existingAppointment) {
        throw new InternalServerErrorException(generateException('Appointment', CommonException.IS_NOT_VALID));
      }

      if (updatedDoc.documentStatus === AppointmentDocumentStatus.SCANNED) {
        await this._appointmentService.markVersionForDocument({ appointment: existingAppointment });
      }

      const result = await this._appointmentService.update(filter, updatedDoc);
      return result;
    } catch (error) {
      throw new InternalServerErrorException('Updating Appointment unsuccessfully');
    }
  }

  @Mutation(() => DocumentEntity, { name: 'generateShippingLabel' })
  async generateShippingLabel(
    @Args({ name: 'appointmentId', nullable: false }) appointmentId: string,
  ): Promise<DocumentDto> {
    return this._appointmentService.generateShippingLabel(appointmentId);
  }

  @Mutation(() => String, { name: 'validateShippingAccountNumber' })
  validateShippingAccountNo(@Args({ name: 'accountNo', nullable: false }) accountNo: string): Promise<string> {
    return this._appointmentService.validateShippingAccountNo(accountNo);
  }

  @Query(() => String, { name: 'countAppointment' })
  async countClientAppointment() {
    const user = getCurrentUser();
    const appointMent = this._appointmentService.appointmentRepository.count({ where: { notary: user.id } });
    return appointMent;
  }
}
