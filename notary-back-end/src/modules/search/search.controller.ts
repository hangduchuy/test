import { BadRequestException, Controller, Get, Query } from '@nestjs/common';
import { ApiOkResponse } from '@nestjs/swagger';
import { validate } from 'class-validator';
import { DeepPartial } from 'typeorm';

import { SearchInputDto } from './dto/SearchInputDto';
import SearchService from './search.service';

@Controller('search')
export class SearchController {
  constructor(private _searchService: SearchService) {}

  @Get('suggestion')
  @ApiOkResponse()
  async searchFullName(@Query() input: DeepPartial<SearchInputDto>): Promise<string[]> {
    input = new SearchInputDto((input as unknown) as any);
    const errors = await validate(input);
    if (errors.length) {
      throw new BadRequestException(JSON.stringify(errors[0].constraints));
    }
    return this._searchService.searchSuggestion(input as SearchInputDto);
  }
}
