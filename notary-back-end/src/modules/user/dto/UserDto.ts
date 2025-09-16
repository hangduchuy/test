'use strict';

import { CompanyRoleType } from '@common/constants/user.constant';
import { IAddress } from '@interfaces/IAddress';
import { IEmailDisable } from '@interfaces/ISparkPost';
import FileEntity from '@modules/file/file.entity';
import TransactionEntity from '@modules/transaction/transaction.entity';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { UserConstant } from '../../../common/constants';
import { AbstractDto } from '../../../common/dto/AbstractDto';
import { UserEntity } from '../user.entity';

export class UserDto extends AbstractDto {
  @ApiProperty({ uniqueItems: true })
  email: string;

  @ApiPropertyOptional()
  username: string;

  @ApiPropertyOptional({ enum: UserConstant.RoleType })
  role: UserConstant.RoleType;

  @ApiPropertyOptional({ enum: UserConstant.StatusType })
  status: UserConstant.StatusType;

  @ApiPropertyOptional()
  firstName: string;

  @ApiPropertyOptional()
  lastName: string;

  @ApiPropertyOptional()
  address1?: string;

  @ApiPropertyOptional()
  address2?: string;

  @ApiPropertyOptional()
  city?: string;

  @ApiPropertyOptional()
  zip?: string;

  @ApiPropertyOptional()
  state?: string;

  @ApiPropertyOptional()
  paymentDetail: string;

  @ApiPropertyOptional()
  paymentAddress: IAddress;

  @ApiPropertyOptional()
  availabilityTimezone: string;

  @ApiPropertyOptional()
  maximumDistance: number;

  @ApiPropertyOptional()
  shippingAddress: string;

  avatar?: FileEntity;

  isVerified: boolean;

  assignedTransactions: TransactionEntity[];

  userAddress: IAddress;

  docShippingAddress: IAddress;

  transactionDistance: number;

  company: string;

  companyRole: CompanyRoleType;

  backupStatus: UserConstant.StatusType;

  /* ============= Use in invoice ============== */
  total: number;

  paid: number;

  balance: number;

  appointmentCount: number;

  /* ============== auth =============== */
  inviteUrl: string;

  emailDisable: IEmailDisable;

  mainLocation: unknown;

  ableScanDoc: boolean;

  isAvailable: boolean;

  constructor(user: UserEntity) {
    super(user);
    this.email = user.email;
    this.role = user.role;
    this.status = user.status;
    this.firstName = user.firstName!;
    this.lastName = user.lastName!;
    this.company = user.company!;
    this.companyRole = user.companyRole!;
    this.address1 = user.address1!;
    this.address2 = user.address2!;
    this.city = user.city!;
    this.zip = user.zip!;
    this.state = user.state!;
    this.paymentAddress = user.paymentAddress!;
    this.paymentDetail = user.paymentDetail!;
    this.shippingAddress = user.shippingAddress!;
    this.availabilityTimezone = user.availabilityTimezone!;
    this.avatar = user.avatar;
    this.isVerified = user.isVerified;
    this.assignedTransactions = user.assignedTransactions;
    this.userAddress = user.userAddress;
    this.docShippingAddress = user.docShippingAddress;
    this.transactionDistance = user.transactionDistance;
    this.maximumDistance = user!.maximumDistance!;

    this.total = user.total;
    this.paid = user.paid;
    this.balance = user.balance;
    this.appointmentCount = user.appointmentCount;

    this.inviteUrl = user.inviteUrl;

    this.backupStatus = user.backupStatus;

    this.emailDisable = user.emailDisable!;

    this.mainLocation = user.mainLocation;

    this.ableScanDoc = user.ableScanDoc;

    this.isAvailable = user.isAvailable;
  }
}
