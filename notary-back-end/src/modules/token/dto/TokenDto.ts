'use strict';

import { ApiPropertyOptional } from '@nestjs/swagger';

import { AbstractDto } from '../../../common/dto/AbstractDto';
import TokenEntity from '../token.entity';

export default class UserDto extends AbstractDto {
  @ApiPropertyOptional()
  token: string;

  @ApiPropertyOptional()
  expired: boolean;

  @ApiPropertyOptional()
  expiredAt: Date;

  constructor(token: TokenEntity) {
    super(token);
    this.token = token.token;
    this.expired = token.expired!;
    this.expiredAt = token.expiredAt!;
  }
}
