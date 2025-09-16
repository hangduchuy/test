import DocumentModule from '@modules/document/document.module';
import FileModule from '@modules/file/file.module';
import TransactionModule from '@modules/transaction/transaction.module';
import { UserModule } from '@modules/user/user.module';
import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { LoggerController } from './logger.controller';
import LoggerEntity from './logger.entity';
import LoggerResolver from './logger.resolver';
import LoggerService from './logger.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([LoggerEntity]),
    forwardRef(() => TransactionModule),
    forwardRef(() => DocumentModule),
    UserModule,
    forwardRef(() => FileModule),
  ],
  exports: [LoggerService],
  providers: [LoggerService, LoggerResolver],
  controllers: [LoggerController],
})
export default class LoggerModule {}
