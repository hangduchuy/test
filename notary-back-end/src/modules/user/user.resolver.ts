import { URLConstant, UserConstant } from '@common/constants';
import { TransactionStatusEnum } from '@common/constants/transaction.constant';
import { CompanyRoleType, NOTARY_DEFAULT_ID, RoleType } from '@common/constants/user.constant';
import { PageOptionsDto } from '@common/dto/PageOptionsDto';
import { IDataLoaders } from '@common/types';
import { getCurrentUser } from '@common/utils/request-context';
import { Loaders } from '@decorators/loader.decorator';
import { Public } from '@decorators/public.decorator';
import AppointmentEntity from '@modules/appointment/appointment.entity';
import AppointmentService from '@modules/appointment/appointment.service';
import { AuthService } from '@modules/auth/auth.service';
import CompanyEntity from '@modules/company/company.entity';
import CompanyService from '@modules/company/company.service';
import ContactEntity from '@modules/contact/contact.entity';
import EmailEntity from '@modules/email/email.entity';
import LocationEntity from '@modules/location/location.entity';
import LocationService from '@modules/location/location.service';
import PriceSettingEntity from '@modules/priceSetting/priceSetting.entity';
import PriceSettingService from '@modules/priceSetting/priceSetting.service';
import ServiceTypeEntity from '@modules/serviceType/serviceType.entity';
import TokenService from '@modules/token/token.service';
import TransactionEntity from '@modules/transaction/transaction.entity';
import TransactionService from '@modules/transaction/transaction.service';
import UserGroupEntity from '@modules/userGroup/userGroup.entity';
import { UserRatingService } from '@modules/userRating/userRating.service';
import UserReviewEntity from '@modules/userReview/userReview.entity';
import UserReviewService from '@modules/userReview/userReview.service';
import UsersLocationsEntity from '@modules/usersLocations/usersLocations.entity';
import UsersLocationsService from '@modules/usersLocations/usersLocations.service';
import UserToGroupService from '@modules/userToGroup/userToGroup.service';
import WorkdayService from '@modules/workday/workday.service';
import { BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { Args, Mutation, Parent, Query, ResolveField, Resolver } from '@nestjs/graphql';
import { UtilsService } from '@providers/utils.service';
import GraphQLJSON from 'graphql-type-json';
import omit from 'lodash/omit';
import { MyConfigService } from 'src/myConfigService/myConfig.service';
import { DeepPartial, FindConditions, FindManyOptions, Not } from 'typeorm';

import AbstractResolverFactory from '../../common/abstract.resolver';
import ContactDto from '../contact/dto/ContactDto';
import DocumentService from '../document/document.service';
import EmailService from '../email/email.service';
import FileService from '../file/file.service';
import WorkdayEntity from '../workday/workday.entity';
import ChangePasswordInput from './dto/ChangePasswordInput';
import { PaginateUser } from './dto/PaginateUser';
import UpdateMeInput from './dto/UpdateMeInput';
import UserArgs from './dto/UserArgs';
import UserInput from './dto/UserInput';
import { UserEntity } from './user.entity';
import { UserService } from './user.service';

export const abstractResolver = AbstractResolverFactory(UserEntity, UserArgs, UserInput);

@Resolver(() => UserEntity)
export class UsersResolver extends abstractResolver {
  constructor(
    private _userService: UserService,
    private _documentService: DocumentService,
    private _emailService: EmailService,
    private _fileService: FileService,
    private _workdayService: WorkdayService,
    private _reviewService: UserReviewService,
    private _transactionService: TransactionService,
    private _userToGroupService: UserToGroupService,
    private _appointmentService: AppointmentService,
    private _userRatingService: UserRatingService,
    public readonly priceSettingService: PriceSettingService,
    public readonly tokenService: TokenService,
    private readonly myConfigService: MyConfigService,
    public readonly authService: AuthService,
    public readonly usersLocationsService: UsersLocationsService,
    public readonly companyService: CompanyService,
    public readonly locationService: LocationService,
  ) {
    super(_userService);
  }

  @ResolveField(() => [ContactEntity])
  async contacts(@Parent() user: UserEntity, @Loaders() loaders: IDataLoaders): Promise<ContactDto[]> {
    const contacts = await loaders.contact.getByUserIds.load(user.id);

    return contacts;
  }

  @ResolveField()
  async otherEmails(@Parent() user: UserEntity) {
    return this._emailService.find({ user: user.id });
  }

  @ResolveField()
  async files(@Parent() user: UserEntity) {
    return this._fileService.find({ user: user.id });
  }

  @ResolveField()
  async documents(@Parent() user: UserEntity) {
    return this._documentService.find({ user: user.id });
  }

  @ResolveField()
  async avatar(@Parent() user: UserEntity, @Loaders() loaders: IDataLoaders) {
    return loaders.file.getAvatarByUserIds.load(user.id);
  }

  @ResolveField(() => [WorkdayEntity])
  async availability(@Parent() user: UserEntity) {
    return this._workdayService.find({ user: user.id });
  }

  @ResolveField(() => [UserReviewEntity])
  async reviews(@Parent() user: UserEntity) {
    return this._reviewService.find({ user: user.id });
  }

  @ResolveField(() => [TransactionEntity])
  async notaryTransactions(@Parent() user: UserEntity) {
    return this._appointmentService.getTransOfNotary(user.id);
  }

  @ResolveField(() => [TransactionEntity])
  async assignedTransactions(@Parent() user: UserEntity) {
    return (await this._userService.findById(user.id, { relations: ['assignedTransactions'] })).assignedTransactions;
  }

  @ResolveField(() => [ServiceTypeEntity])
  async notaryServiceTypes(@Parent() user: UserEntity) {
    return (await this._userService.findById(user.id, { relations: ['notaryServiceTypes'] })).notaryServiceTypes;
  }

  @ResolveField(() => [TransactionEntity])
  async createdTransactions(@Parent() user: UserEntity) {
    return this._transactionService.find({
      createdBy: user.id,
      status: Not(TransactionStatusEnum.CANCELLED),
    });
  }

  @ResolveField(() => [UserGroupEntity])
  async groups(@Parent() user: UserEntity) {
    return this._userToGroupService.getGroupsOfUser(user);
  }

  @ResolveField(() => [AppointmentEntity])
  async appointments(@Parent() user: UserEntity) {
    return this._appointmentService.find({ notary: user.id });
  }

  @ResolveField(() => Number)
  async rating(@Parent() user: UserEntity): Promise<number> {
    const { average } = await this._userRatingService.getAverageRating(user.id);
    return average || 0;
  }

  @Query(() => PaginateUser, { name: 'findNotaryEntity' })
  async getNotary(
    @Args({ nullable: true, name: 'appointmentAddress' }) address: string,
    @Args({ nullable: true, name: 'appointmentCoordinate', type: () => GraphQLJSON }) coordinate: number[],
    @Args({ nullable: true, name: 'matchState' }) state: string,
    @Args({ nullable: true, name: 'pagination' }) pageOptionsDto?: PageOptionsDto,
    @Args({ nullable: true, name: 'dateTime' }) dateTime?: string,
    @Args({ nullable: true, name: 'duration' }) duration?: number,
    @Args({ nullable: true, name: 'query' }) query?: string,
    @Args({ nullable: true, name: 'requiredScanDoc' }) requiredScanDoc?: boolean,
    @Args({ nullable: true, name: 'transactionId', type: () => String }) transactionId?: string,
  ): Promise<unknown> {
    const user = getCurrentUser();
    try {
      this._userService.checkGetNotaryPermission();
      const [notaries, itemCount] = await this._userService.findAndCountMatchedNotaries({
        pageOptionsDto,
        address,
        coordinate,
        state,
        dateTime,
        query,
        duration,
        requiredScanDoc,
        transactionId,
        currentUser: user,
      });

      return new PaginateUser(notaries, {
        itemCount,
        pageOptions: pageOptionsDto!,
      });
    } catch (err) {
      console.error(err);
      throw new InternalServerErrorException(err);
    }
  }

  @ResolveField(() => CompanyEntity, { nullable: true })
  async company(@Parent() user: UserEntity) {
    return user.companyId ? this.companyService.findById(user.companyId) : null;
  }

  // only for notary
  @ResolveField(() => [PriceSettingEntity], { nullable: true })
  async specificPrices(
    @Parent() user: UserEntity,
    @Args({ name: 'transactionType', nullable: true }) transactionType?: string,
  ) {
    if (user.role !== RoleType.NOTARY) {
      return null;
    }

    const prices = await this.priceSettingService.find(
      transactionType ? { transactionType, notary: user.id } : { notary: user.id },
    );

    const notaryDefaultIndex = prices.findIndex((price) => price.notary === NOTARY_DEFAULT_ID);
    if (notaryDefaultIndex >= 0) {
      prices.splice(notaryDefaultIndex, 1);
    }

    return prices;
  }

  @Query(() => PaginateUser, { name: 'findInvoiceUserEntity' })
  async getInvoiceUser(
    @Args({ type: () => UserArgs }) filter: FindManyOptions<UserEntity>,
    @Args({ name: 'pagination', nullable: true }) pageOptionsDto?: PageOptionsDto,
    @Args({ name: 'query', nullable: true }) query?: string,
    @Args({ nullable: true, name: 'hasBalance' }) hasBalance?: boolean,
  ): Promise<PaginateUser> {
    pageOptionsDto = pageOptionsDto || new PageOptionsDto();
    const [users, count] = await this._userService.getInvoiceUser(filter, pageOptionsDto, query, hasBalance);

    return new PaginateUser(users, {
      itemCount: count,
      pageOptions: pageOptionsDto,
    });
  }

  // only for notary
  @Query(() => PaginateUser, { name: 'findServiceTransactionTypeUserEntity' })
  async getServiceTransTypeUser(
    @Args({ name: 'transactionType', nullable: false }) transactionType: string,
    @Args({ name: 'pagination', nullable: true }) pageOptionsDto?: PageOptionsDto,
    @Args({ type: () => UserConstant.StatusType, name: 'status', nullable: true }) status?: UserConstant.StatusType,
    @Args({ name: 'query', nullable: true }) query?: string,
  ): Promise<PaginateUser> {
    pageOptionsDto = pageOptionsDto || new PageOptionsDto();
    const [users, count] = await this._userService.getUserServiceTransType(
      pageOptionsDto,
      transactionType,
      status,
      query,
    );

    return new PaginateUser(users, {
      itemCount: count,
      pageOptions: pageOptionsDto,
    });
  }

  @ResolveField(() => String, { nullable: true, name: 'inviteUrl' })
  async inviteUrl(@Parent() user: UserEntity) {
    const userAuth = getCurrentUser();
    // only provide to admin
    if (
      userAuth.role !== UserConstant.RoleType.ADMIN &&
      userAuth.role !== RoleType.CLIENT &&
      userAuth.companyId !== user.companyId
    ) {
      return null;
    }

    // get token from db
    const url = `${this.myConfigService.data.feUrl}/${URLConstant.AUTH.SIGNUP}`;
    let token = await this.tokenService.findOne({ user: user.id, expired: false });
    let isExpired = true;

    if (token) {
      if (token?.expiredAt && token.expiredAt.getTime() > new Date().getTime()) {
        // token is not expired
        isExpired = false;
      }
    }
    // token expired
    if (isExpired) {
      await this.tokenService.revokeOldTokens(user.id);

      token = await this.tokenService.create({
        user: user.id,
        token: UtilsService.generateSHA256String(),
      });
    }

    return `${url}?token=${token.token}`;
  }

  @Mutation(() => UserEntity, { name: 'enableUserEntity' })
  async enableUser(@Args({ type: () => UserArgs }) filter: FindConditions<UserEntity>) {
    const admin = getCurrentUser();
    if (admin?.role !== UserConstant.RoleType.ADMIN && admin?.role !== UserConstant.RoleType.CLIENT) {
      throw new BadRequestException('Permission denied!');
    }
    let user = await this._userService.findOne(filter);
    if (user) {
      user = await this._userService.enableUser(user);
      return user;
    }
    throw new BadRequestException('Can not find user');
  }

  @Public()
  @Mutation(() => UserEntity, { name: 'signUpUserEntity' })
  async signUpUser(
    @Args('updatedDoc', { type: () => UserInput }) updatedDoc: DeepPartial<UserEntity>,
    @Args('token', { type: () => String }) token: string,
  ) {
    const user = await this.authService.verifySignupToken(token);

    const result = await this._userService.update({ id: user.id }, updatedDoc);

    if (result) {
      return result;
    }

    throw new InternalServerErrorException('Failed');
  }

  @Query(() => PaginateUser, { name: 'findUserEntityWithRole' })
  async findWithPaginationWithRole(
    @Args({ type: () => UserArgs }) filter: FindManyOptions<UserEntity>,
    @Args({ name: 'pagination', nullable: true }) pageOptionsDto?: PageOptionsDto,
    @Args({ name: 'query', nullable: true }) query?: string,
  ): Promise<PaginateUser> {
    const admin = getCurrentUser();
    if (!admin || (admin?.role !== RoleType.ADMIN && admin?.role !== RoleType.CLIENT)) {
      throw new BadRequestException('Permission denied');
    }

    /*
     * 1. If user is super client => find out users that are same company
     * 2. If user is location admin => find out users that are under management of <admin>
     */
    const locationFilter: { locationIds?: string[] } = {};
    if (admin.role === RoleType.CLIENT && admin.companyRole === CompanyRoleType.REGULAR) {
      const permissions = await this.usersLocationsService.getLocationsAdmin(admin);
      if (permissions.length > 0) {
        let finalLocationIds: string[] = [];
        // only get users at where <admin> is location admin
        if ((filter as UserArgs).locationIds) {
          (filter as any).locationIds.forEach((locationId: any) => {
            if (permissions.some((p) => p.location === locationId)) {
              finalLocationIds.push(locationId);
            }
          });
        } else {
          finalLocationIds = permissions.map((p) => p.location as string);
        }
        if (finalLocationIds.length > 0) {
          locationFilter.locationIds = finalLocationIds;
        }
      } else {
        throw new BadRequestException('Permission denied');
      }
    }

    const newFilters =
      admin?.role === RoleType.CLIENT
        ? ({
            ...omit(filter, ['pagination', 'query']),
            company: admin.companyId,
            ...locationFilter,
          } as unknown as FindManyOptions<UserEntity>)
        : omit(filter, ['pagination', 'query']);

    pageOptionsDto = pageOptionsDto || new PageOptionsDto();

    const [users, itemCount] = await this._userService.findWithPagination(newFilters, pageOptionsDto, query);

    return new PaginateUser(users, {
      itemCount,
      pageOptions: pageOptionsDto,
    });
  }

  @ResolveField(() => [UsersLocationsEntity], { nullable: true })
  async usersLocations(@Parent() user: UserEntity) {
    return this.usersLocationsService.find({ user: user.id });
  }

  @ResolveField(() => Boolean, { nullable: true })
  async isAssignedTransaction(
    @Parent() user: UserEntity,
    @Args({ name: 'transaction', nullable: true }) transaction?: string,
  ): Promise<boolean> {
    if (!transaction) {
      return false;
    }
    return this._userService.isAssignedTransaction(user, transaction);
  }

  @ResolveField(() => LocationEntity, { nullable: true })
  async mainLocation(@Parent() user: UserEntity) {
    if (!user.mainLocation) {
      return null;
    }
    const mainLocation = await this.locationService.findById(user.mainLocation);
    return mainLocation;
  }

  @Mutation(() => UserEntity, { name: 'createNotaryServiceType' })
  async createNotaryServiceType(
    @Args('filter', { type: () => UserInput }) filter: DeepPartial<UserEntity>,
    @Args('doc', { type: () => UserInput }) doc: DeepPartial<UserEntity>,
  ) {
    const results = await this._userService.update({ id: filter.id }, { notaryServiceTypes: doc.notaryServiceTypes });

    return results;
  }

  @Query(() => PaginateUser, { name: 'findSignatoryUserEntity' })
  async getSignatoryUserEntity(
    @Args({ type: () => UserArgs }) filter: FindManyOptions<UserEntity>,
    @Args({ name: 'pagination', nullable: true }) pageOptionsDto?: PageOptionsDto,
    @Args({ name: 'query', nullable: true }) query?: string,
  ) {
    const newFilters = omit(filter, ['pagination', 'query']);

    pageOptionsDto = pageOptionsDto || new PageOptionsDto();

    const [signatories, itemCount] = await this._userService.getSignatories(newFilters, pageOptionsDto, query);

    return new PaginateUser(signatories, {
      itemCount,
      pageOptions: pageOptionsDto,
    });
  }

  @Query(() => UserEntity, { name: 'findOneSignatory', nullable: true })
  async findOneSignatoryEntity(@Args('email') email: string) {
    const signatory = await this._userService.findOne({
      email: email.toLowerCase(),
      role: RoleType.SIGNATORY,
    });
    return signatory;
  }

  @Mutation(() => UserEntity, { name: 'updateMe' })
  async updateMe(@Args('data', { type: () => UpdateMeInput }) data: UpdateMeInput) {
    const user = getCurrentUser();
    if (user) {
      const { contacts, otherEmails, companyName, ...restData } = data;
      console.log('🚀 ~ UsersResolver ~ updateMe ~ contacts:', contacts);

      // Create a set of existing contact IDs for quick lookup

      // Handle contact inputs
      if (contacts?.length) {
        const updateContactIds = new Set();

        for (const contactData of contacts) {
          if (contactData.id) {
            const existingContact = user.contacts?.find((contact) => contact.id === contactData.id);
            if (existingContact) {
              updateContactIds.add(existingContact.id);
              Object.assign(existingContact, contactData);
            }
          } else {
            contactData.userId = user.id;
            const newContact = new ContactEntity();
            Object.assign(newContact, contactData);
            user.contacts?.push(newContact);
          }
        }

        user.contacts?.forEach((contact) => {
          if (contact.id && !updateContactIds.has(contact.id)) {
            contact.deletedAt = new Date();
          }
        });
      }

      if (otherEmails?.length) {
        const updateEmailIds = new Set();

        for (const emailData of otherEmails) {
          if (emailData.id) {
            const existingEmail = user.otherEmails?.find((email) => email.id === emailData.id);
            if (existingEmail) {
              updateEmailIds.add(existingEmail.id);

              Object.assign(existingEmail, emailData);
            }
          } else {
            emailData.user = user.id;
            const newEmail = new EmailEntity();
            Object.assign(newEmail, emailData);
            user.otherEmails?.push(newEmail);
          }
        }
        user.otherEmails?.forEach((email) => {
          if (email.id && !updateEmailIds.has(email.id)) {
            email.deletedAt = new Date();
          }
        });
      }

      if (companyName) {
        Object.assign(user.company!, {
          name: companyName,
        });
      }

      // Update user data
      Object.assign(user, restData);
      await this._userService.userRepository.save(user);
    }
    return user;
  }

  @Mutation(() => UserEntity, { name: 'changePassword' })
  async changePassword(@Args('data', { type: () => ChangePasswordInput }) data: ChangePasswordInput) {
    const user = getCurrentUser();
    const isPasswordValid = await UtilsService.validateHash(data.oldPassword, user?.password);

    if (!isPasswordValid) {
      throw new BadRequestException('Invalid old password');
    }

    user.password = data.newPassword;
    await this._userService.userRepository.save(user);

    return user;
  }
}
