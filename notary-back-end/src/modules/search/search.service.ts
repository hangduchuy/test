import { allowSearchEntities } from '@common/constants/search.constant';
import { ElasticsearchService } from '@modules/elasticsearch/elasticsearch.service';
import { REDIS_CLIENT } from '@modules/redis/redis.constants';
import { Inject, Injectable } from '@nestjs/common';
import { Redis } from 'ioredis';

import { SearchInputDto } from './dto/SearchInputDto';

@Injectable()
export default class SearchService {
  constructor(
    @Inject(REDIS_CLIENT) private readonly _redisClient: Redis,
    public readonly elsService: ElasticsearchService,
  ) {}

  public searchSuggestion(input: SearchInputDto): Promise<string[]> {
    return this.elsService.searchSuggestion(
      (input as any).entities.map((e: any) => (allowSearchEntities as any)[e]),
      input.searchInput,
      { take: input.take },
    );
  }
}
