 
'use strict';

import { allowSearchEntities } from '@common/constants/search.constant';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ArrayNotEmpty, IsArray, IsNotEmpty, IsNumber, IsPositive, IsString } from 'class-validator';

export class SearchInputDto {
  constructor(payload?: { searchInput: string; entities: string; take: string }) {
    this.searchInput = payload?.searchInput || '';
    this.entities = (payload?.entities || Object.keys(allowSearchEntities).join(','))
      .split(',')
      .filter((e) => Object.keys(allowSearchEntities).some((ae) => ae === e));
    this.take = parseInt(payload?.take || '10', 10);
  }

  // someurl?searchInput=abc&entities=company,user&take=5
  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  searchInput: string;

  @IsArray()
  @ArrayNotEmpty()
  @ApiPropertyOptional()
  entities?: string[];

  @IsNumber()
  @IsNotEmpty()
  @IsPositive()
  @ApiPropertyOptional()
  take?: number;
}
