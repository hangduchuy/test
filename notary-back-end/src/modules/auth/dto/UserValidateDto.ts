'use strict';

import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsString } from 'class-validator';

import { AUTH } from '../../../common/constants/url.constant';

export class UserValidateDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  token: string;

  // @IsString()
  // @IsNotEmpty()
  // @ApiProperty()
  // userId: string;

  @IsEnum(AUTH)
  @IsNotEmpty()
  @ApiProperty({ enum: AUTH })
  type: AUTH;
}
