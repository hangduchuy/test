import type { ModuleMetadata } from '@nestjs/common/interfaces';
import type { Redis, RedisOptions } from 'ioredis';

export interface IRedisModuleOptions extends RedisOptions {
  url?: string;
  onClientReady?(client: Redis): void;
}

export interface IRedisModuleAsyncOptions extends Pick<ModuleMetadata, 'imports'> {
  useFactory?: (...args: any[]) => IRedisModuleOptions;
  inject?: any[];
}
