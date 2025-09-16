'use strict';

import { CompanyRoleType } from '@common/constants/user.constant';
import CompanyInput from '@modules/company/dto/CompanyInput';
import ServiceTypeInput from '@modules/serviceType/dto/ServiceTypeInput';
import UsersLocationsInput from '@modules/usersLocations/dto/UsersLocationsInput';
import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional } from 'class-validator';

import { UserConstant } from './../../../common/constants';

export class UserInviteDto {
  @IsEmail()
  @IsNotEmpty()
  @ApiProperty()
  email: string;

  @IsOptional()
  @ApiProperty()
  firstName?: string;

  @IsOptional()
  @ApiProperty()
  lastName?: string;

  @IsOptional()
  @ApiProperty({
    enum: UserConstant,
  })
  role?: UserConstant.RoleType;

  @IsOptional()
  @ApiProperty({ type: [ServiceTypeInput] })
  serviceTypes?: ServiceTypeInput[];

  @IsOptional()
  @ApiProperty({ type: CompanyInput })
  company?: CompanyInput;

  @IsOptional()
  @ApiProperty({ enum: CompanyRoleType })
  companyRole?: CompanyRoleType;

  @IsOptional()
  @ApiProperty({ type: [UsersLocationsInput] })
  usersLocations?: UsersLocationsInput[];

  @IsOptional()
  @ApiProperty()
  contact?: string;
}
