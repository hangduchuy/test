import AppointmentModule from '@modules/appointment/appointment.module';
import { AuthModule } from '@modules/auth/auth.module';
import LoggerModule from '@modules/logger/logger.module';
import NotificationModule from '@modules/notification/notification.module';
import TransactionModule from '@modules/transaction/transaction.module';
import { UserModule } from '@modules/user/user.module';
import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import FileModule from '../file/file.module';
import { DocumentController } from './document.controller';
import DocumentEntity from './document.entity';
import DocumentResolver from './document.resolver';
import DocumentService from './document.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([DocumentEntity]),
    forwardRef(() => FileModule),
    forwardRef(() => TransactionModule),
    forwardRef(() => AppointmentModule),
    forwardRef(() => AuthModule),
    forwardRef(() => UserModule),
    forwardRef(() => LoggerModule),
    NotificationModule,
  ],
  exports: [DocumentService],
  providers: [DocumentService, DocumentResolver],
  controllers: [DocumentController],
})
export default class DocumentModule {}
