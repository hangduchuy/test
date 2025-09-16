import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import * as dotenv from 'dotenv';
import { ConnectionOptions } from 'typeorm-seeding';

import { SnakeNamingStrategy } from './src/snake-naming.strategy';

dotenv.config({
  path: `env/.env.${process.env.NODE_ENV}`,
});
const configs: TypeOrmModuleOptions & ConnectionOptions = {
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  synchronize: !!process.env.DB_SYNC,
  namingStrategy: new SnakeNamingStrategy(),
  logging: false,
  logger: undefined,
  entities: ['src/modules/**/*.entity{.ts,.js}'],
  migrations: ['src/database/migrations/*{.ts,.js}'],
  factories: ['src/database/factories/*{.ts,.js}'],
  seeds: ['src/database/seeds/*{.ts,.js}'],
  migrationsTransactionMode: 'each',
};

module.exports = configs;
