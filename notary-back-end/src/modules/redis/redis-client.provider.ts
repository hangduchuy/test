import type { Provider } from '@nestjs/common';
import { RedisPubSub } from 'graphql-redis-subscriptions';
import Redis from 'ioredis';
import { MyConfigService } from 'src/myConfigService/myConfig.service';

import { PUB_SUB_KEY, REDIS_CLIENT } from './redis.constants';

export const createClient = (): Provider => ({
  provide: REDIS_CLIENT,
  //   retryStrategy: (times) =>
  //     // reconnect after
  //     Math.min(times * 50, 2000),
  useFactory: (myConfigService: MyConfigService) => new Redis(myConfigService.data.redis),
  inject: [MyConfigService],
});

export const createPubsub = (): Provider => ({
  provide: PUB_SUB_KEY,

  useFactory: (myConfigService: MyConfigService) =>
    new RedisPubSub({
      publisher: new Redis(myConfigService.data.redis),
      subscriber: new Redis(myConfigService.data.redis),
    }),
  inject: [MyConfigService],
});
