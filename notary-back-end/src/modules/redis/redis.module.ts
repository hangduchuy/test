// import { Global, Module } from '@nestjs/common';

// import { PUB_SUB_KEY, REDIS_CLIENT } from './redis.constants';

// @Global()
// @Module({
//   providers: [
//     { provide: PUB_SUB_KEY, useValue: {} },
//     { provide: REDIS_CLIENT, useValue: {} },
//   ],
//   exports: [PUB_SUB_KEY, REDIS_CLIENT],
// })
// export class RedisModule {}
import { Global, Module, OnModuleDestroy } from '@nestjs/common';
import { ModuleRef } from '@nestjs/core';
import { RedisPubSub } from 'graphql-redis-subscriptions';
import { Cluster, Redis } from 'ioredis';

import { PUB_SUB_KEY, REDIS_CLIENT } from './redis.constants';
import { IRedisModuleOptions } from './redis.interface';
import { createClient, createPubsub } from './redis-client.provider';

@Global()
@Module({
  providers: [createClient(), createPubsub()],
  exports: [PUB_SUB_KEY, REDIS_CLIENT],
})
export class RedisModule implements OnModuleDestroy {
  constructor(private readonly _moduleRef: ModuleRef) {}

  closeConnection = (client: Redis | Cluster) => (options: IRedisModuleOptions) => {
    if (client && !options.keepAlive) {
      client.disconnect();
    }
  };

  onModuleDestroy(): void {
    const redisClient = this._moduleRef.get<Redis>(REDIS_CLIENT);
    const redisPubsub = this._moduleRef.get<RedisPubSub>(PUB_SUB_KEY);
    this.closeConnection(redisClient);
    this.closeConnection(redisPubsub.getPublisher());
    this.closeConnection(redisPubsub.getSubscriber());
  }
}
