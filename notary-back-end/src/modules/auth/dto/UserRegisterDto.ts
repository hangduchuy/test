'use strict';

import { UserConstant } from '@common/constants';
import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsIn, IsNotEmpty, IsString, MinLength } from 'class-validator';
export class UserRegisterDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  readonly firstName: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  readonly lastName: string;

  @IsEmail()
  @IsNotEmpty()
  @ApiProperty()
  readonly email: string;

  //TODO: Should be strong password
  @IsString()
  @MinLength(6)
  @ApiProperty({ minLength: 6 })
  readonly password: string;

  @IsIn([UserConstant.RoleType.SIGNATORY, UserConstant.RoleType.NOTARY])
  @ApiProperty({
    enum: [UserConstant.RoleType.NOTARY, UserConstant.RoleType.SIGNATORY],
  })
  role: UserConstant.RoleType;
}
