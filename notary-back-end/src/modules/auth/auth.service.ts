import { NumberType } from '@common/constants/contact.constant';
import { EmailCategories } from '@common/constants/email.constant';
import { TokenType } from '@common/constants/token.constant';
import { CompanyRoleType, RoleType } from '@common/constants/user.constant';
import { OkResponse } from '@common/dto/OkResponse';
import { CommonException } from '@common/errors';
import { validateExtraAuthCondition } from '@common/utils/auth.utils';
import { ServerException } from '@exceptions/server.exception';
import { IAuthToken } from '@interfaces/IAuthToken';
import { IEmailDisable } from '@interfaces/ISparkPost';
import { IEmailUserAuth } from '@interfaces/IUser';
import CompanyService from '@modules/company/company.service';
import ContactService from '@modules/contact/contact.service';
import LocationService from '@modules/location/location.service';
import NotificationService from '@modules/notification/notification.service';
import TransactionTypeService from '@modules/transactionType/transactionType.service';
import UsersLocationsInput from '@modules/usersLocations/dto/UsersLocationsInput';
import UsersLocationsEntity from '@modules/usersLocations/usersLocations.entity';
import UsersLocationsService from '@modules/usersLocations/usersLocations.service';
import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { MyConfigService } from 'src/myConfigService/myConfig.service';
import { v4 as uuid } from 'uuid';

import { URLConstant, UserConstant } from '../../common/constants';
import { UserNotFoundException } from '../../exceptions/user-not-found.exception';
import { UtilsService } from '../../providers/utils.service';
import { SparkpostService } from '../../shared/services/sparkpost.service';
import TokenService from '../token/token.service';
import { UserDto } from '../user/dto/UserDto';
import { UserEntity } from '../user/user.entity';
import { UserService } from '../user/user.service';
import { TokenPayloadDto } from './dto/TokenPayloadDto';
import { UserInviteDto } from './dto/UserInviteDto';
import { UserLoginDto } from './dto/UserLoginDto';
import { UserRegisterDto } from './dto/UserRegisterDto';

@Injectable()
export class AuthService {
  constructor(
    public readonly jwtService: JwtService,
    private readonly myConfigService: MyConfigService,
    public readonly userService: UserService,
    public readonly tokenService: TokenService,
    public readonly sparkpostService: SparkpostService,
    public readonly notificationService: NotificationService,
    public readonly locationService: LocationService,
    public readonly usersLocationsService: UsersLocationsService,
    public readonly companyService: CompanyService,
    public readonly contactService: ContactService,
    public readonly transactionTypeService: TransactionTypeService,
  ) {}

  async createToken(user: UserEntity | UserDto): Promise<TokenPayloadDto> {
    return new TokenPayloadDto({
      expiresIn: this.myConfigService.data.jwt.accessExpirationTime,
      accessToken: await this.jwtService.signAsync(
        { id: user.id, type: TokenType.ACCESS },
        { expiresIn: this.myConfigService.data.jwt.accessExpirationTime },
      ),
      refreshToken: await this.jwtService.signAsync(
        { id: user.id, type: TokenType.REFRESH },
        { expiresIn: this.myConfigService.data.jwt.refreshExpirationTime },
      ),
    });
  }

  async validateUser(userLoginDto: UserLoginDto): Promise<UserEntity> {
    const user = await this.userService.findOne(
      {
        email: userLoginDto.email,
      },
      { relations: ['avatar', 'userToLocations'] },
    );

    const isPasswordValid = await UtilsService.validateHash(userLoginDto.password, user?.password);

    if (!user || !isPasswordValid) {
      throw new UserNotFoundException();
    }

    validateExtraAuthCondition(user);

    return user;
  }

  changePassword(user: UserEntity, newPassword: string): Promise<UserEntity> {
    if (newPassword.length < 6) {
      throw new BadRequestException('Invalid new password');
    }
    return this.userService.update({ email: user.email }, { password: newPassword });
  }

  async sendConfirmationEmail(
    userInviteDto: UserInviteDto,
    type: URLConstant.AUTH,
    admin?: UserEntity,
  ): Promise<IEmailUserAuth> {
    const {
      email,
      role,
      serviceTypes,
      company,
      companyRole,
      firstName,
      lastName,
      usersLocations = [],
      contact,
    } = userInviteDto;
    const isSignUp = type === URLConstant.AUTH.SIGNUP;
    let user = await this.userService.findOne({ email });

    if (!user) {
      if (isSignUp) {
        if (!role) {
          throw new Error('Role required');
        }

        // UPDATE: Users can create signatories
        // if (
        //   (role === RoleType.NOTARY || role === RoleType.ADMIN || role === RoleType.SIGNATORY) &&
        //   admin.role !== RoleType.ADMIN
        // ) {
        //   // only ADMIN can set these roles
        //   throw new Error('Only SysAdmin can set SysAdmin/Notary/Signatory');
        // }

        if (admin?.role === RoleType.ADMIN && role === RoleType.CLIENT && !company) {
          throw new Error('Company required');
        }

        const newUserInfo: any = {
          email,
          firstName,
          lastName,
          role,
          password: uuid(),
          id: uuid(),
        };

        /*
         * There's 3 acceptable cases can happen
         * > case 1: Super admin invite Super admin
         * > case 2: Super admin invite (location admin/employee/none)
         * > case 3: Location admin invite (location admin/employee/none)
         * ================================
         * There's 3 cases will be rejected
         * > case 1: (location admin/employee/none) invite super admin
         * > case 2: super admin invite (location admin/employee/none) to locations do not belong to super admin
         * > case 3: (employee/none) invite location admin
         * > case 4: location admin invite (employee/none) with no location or locations do not belong to super admin
         */
        const usersLocationsInstances: UsersLocationsInput[] = [];
        if (admin?.role === RoleType.CLIENT && role !== RoleType.SIGNATORY) {
          // check params
          usersLocations.forEach((userLocation) => {
            if (
              typeof userLocation.location !== 'string' ||
              typeof userLocation.manageLocationsPermission !== 'boolean' ||
              typeof userLocation.manageUsersPermission !== 'boolean' ||
              typeof userLocation.clientPermission !== 'boolean'
            ) {
              throw new BadRequestException('Invalid payload');
            }
          });
          // ============ REJECTED CASES ================
          if (admin.companyRole === CompanyRoleType.REGULAR && companyRole === CompanyRoleType.ADMIN) {
            // case 1: (location admin/employee/none) invite super admin
            throw new Error('Permission denied, (location admin/employee/none) user can not invite super admin');
          }

          if (admin.companyRole === CompanyRoleType.REGULAR && usersLocations.length === 0) {
            throw new Error('usersLocations required');
          }

          if (
            admin.companyRole === CompanyRoleType.ADMIN &&
            companyRole === CompanyRoleType.REGULAR &&
            usersLocations?.length > 0
          ) {
            // case 2: super admin invite (location admin/employee/none) to locations do not belong to super admin
            // check those location belong to super admin
            const companyLocations = await this.locationService.find({ company: admin.companyId });
            if (
              usersLocations.some((userLocation) =>
                companyLocations.every((companyLocation) => userLocation.location !== companyLocation.id),
              )
            ) {
              throw new Error('Some locations do not belong to super admin');
            }
            // assign location to user
            usersLocations.forEach((userLocation) =>
              usersLocationsInstances.push({
                user: newUserInfo.id,
                location: userLocation.location,
                manageLocationsPermission: userLocation.manageLocationsPermission,
                manageUsersPermission: userLocation.manageUsersPermission,
                clientPermission: userLocation.clientPermission,
              } as UsersLocationsInput),
            );
          }

          if (admin.companyRole === CompanyRoleType.REGULAR) {
            // case 3: (employee/none) invite location admin
            // case 4: location admin invite (employee/none) with no location or locations do not belong to super admin
            // (!) case 3 + case 4 can be merged
            const usersLocationsAdmin = await this.usersLocationsService.find({
              user: admin.id,
              ...this.usersLocationsService.getLocationAdminCondition(),
            });
            if (
              usersLocations.some((userLocation) =>
                usersLocationsAdmin.every((userLocationAdmin) => userLocationAdmin.location !== userLocation.location),
              )
            ) {
              throw new Error('Permission denied, you dont have privilege on some location');
            }
            // assign location to user
            usersLocations.forEach((userLocation) =>
              usersLocationsInstances.push({
                user: newUserInfo.id,
                location: userLocation.location,
                manageLocationsPermission: userLocation.manageLocationsPermission,
                manageUsersPermission: userLocation.manageUsersPermission,
                clientPermission: userLocation.clientPermission,
              } as UsersLocationsInput),
            );
          }
          // same company
          newUserInfo.company = admin.companyId;
          // if no role pointed (REGULAR for company is default)
          newUserInfo.companyRole = companyRole || CompanyRoleType.REGULAR;
        }

        if (admin?.role === RoleType.ADMIN && role === RoleType.CLIENT) {
          const companyCreated = await this.companyService.create(company as any);
          const { serviceTypes: cs } = await this.companyService.findById(companyCreated.id, {
            relations: ['serviceTypes'],
          });

          if (Array.isArray(serviceTypes) && serviceTypes.length > 0) {
            const serviceTypeIds = serviceTypes.map((serviceTypeId) => serviceTypeId.id);

            await this.transactionTypeService.createCloneTransactionTypesForClientCompany(
              serviceTypeIds,
              companyCreated.id,
              true,
            );
          }

          await this.companyService.update({ id: companyCreated.id }, { serviceTypes: (serviceTypes as any) || cs });
          newUserInfo.company = companyCreated.id;
          newUserInfo.companyRole = CompanyRoleType.ADMIN; // (Super ADMIN for company is default)
        }

        user = await this.userService.create(newUserInfo);

        if (contact) {
          await this.contactService.create({
            userId: user.id,
            number: contact,
            type: 'MAIN',
            numberType: NumberType.CELL,
            priority: 0,
          });
        }

        if (usersLocationsInstances.length > 0) {
          await this.usersLocationsService.createMany(usersLocationsInstances as UsersLocationsEntity[]);
        }

        this.notificationService.create({
          title: 'Your profile is not finished',
          link: '/setup-wizard',
          receiver: user.id,
        });
      } else {
        throw new UserNotFoundException('Cannot find user with provided email');
      }
    }

    if (isSignUp && user.status !== UserConstant.StatusType.SENT) {
      throw new BadRequestException('Cannot reinvite disabled | active user');
    }

    void this.tokenService.revokeOldTokens(user.id);

    const tokenEntity = await this.tokenService.create({
      user: user.id,
      token: UtilsService.generateSHA256String(),
    });

    const { token } = tokenEntity;

    const url = `${this.myConfigService.data.feUrl}/${type}`;
    const data = { token, url, username: email };

    await this.sparkpostService.send(type, email, data, EmailCategories.PROFILE, { profile: false } as IEmailDisable);
    // Return id for signatory invitation
    if (user.role === RoleType.SIGNATORY) {
      return {
        id: user.id,
        ...data,
      };
    }

    return data;
  }

  async verifySignupToken(token: string): Promise<UserEntity> {
    const verifyTokenEntity = await this.tokenService.findOne({ token, expired: false }, { relations: ['user'] });

    if (!verifyTokenEntity) {
      throw new BadRequestException('expired token');
    }

    if (verifyTokenEntity.token === token) {
      return verifyTokenEntity.user as unknown as UserEntity;
    }

    throw new BadRequestException('invalid token');
  }

  async validateAccessToken(token: string): Promise<UserEntity> {
    if (!token) {
      console.error('Access token is not set');
      throw new UnauthorizedException('Access token is not set');
    }
    // validate access token
    const payload = this.jwtService.verify<IAuthToken>(token, {
      secret: this.myConfigService.data.jwt.secret,
    });
    if (payload.type !== TokenType.ACCESS) {
      console.error("Use token with type 'ACCESS_TOKEN'");
      throw new UnauthorizedException("Use token with type 'ACCESS_TOKEN'");
    }
    // get user
    const user = await this.userService.findOne({ id: payload.id });
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    return user;
  }

  async refreshToken(refreshToken: string): Promise<TokenPayloadDto> {
    try {
      if (!refreshToken) {
        throw new UnauthorizedException('Refresh token is not set');
      }

      const payload = await this.jwtService.verifyAsync<IAuthToken>(refreshToken, {
        secret: this.myConfigService.data.jwt.secret,
      });

      if (payload.type !== TokenType.REFRESH) {
        throw new UnauthorizedException();
      }

      const user = await this.userService.findOne({ id: payload.id }, { relations: ['userToLocations'] });
      if (!user) {
        throw new UnauthorizedException();
      }

      return await this.createToken(user);
    } catch (error) {
      throw new ServerException({
        error,
        serveMessage: CommonException.REFRESH_TOKEN_ERROR,
      });
    }
  }

  async signup(payload: UserRegisterDto): Promise<OkResponse> {
    try {
      const isEmailExisted = await this._checkEmailExists(payload.email);
      if (isEmailExisted) {
        throw new BadRequestException('Email is already in use');
      }

      await this.userService.create({ ...payload, status: UserConstant.StatusType.REGISTERED });

      return { ok: true };
    } catch (error) {
      throw new ServerException({
        error,
      });
    }
  }

  private async _checkEmailExists(email: string): Promise<boolean> {
    const response = await this.userService
      .createQueryBuilder('user')
      .select('1')
      .where('user.email = :email', { email })
      .getRawOne();

    return !!response;
  }
}
