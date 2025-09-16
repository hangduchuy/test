'use strict';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsAlphanumeric, IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class SendContactEmailDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  readonly fullname: string;

  @IsString()
  @IsNotEmpty()
  @IsEmail()
  @ApiProperty()
  readonly email: string;

  @IsString()
  @IsAlphanumeric()
  @IsNotEmpty()
  @ApiProperty()
  readonly phone: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  readonly professional: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional()
  readonly additional?: string;
}
