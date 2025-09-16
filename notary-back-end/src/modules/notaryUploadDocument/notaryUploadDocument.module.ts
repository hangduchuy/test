import AppointmentModule from '@modules/appointment/appointment.module';
import { AuthModule } from '@modules/auth/auth.module';
import DocumentModule from '@modules/document/document.module';
import LoggerModule from '@modules/logger/logger.module';
import NotificationModule from '@modules/notification/notification.module';
import { ReturnedDocumentFeedbackModule } from '@modules/returnedDocumentFeedback/returnedDocumentFeedback.module';
import TransactionModule from '@modules/transaction/transaction.module';
import { UserModule } from '@modules/user/user.module';
import UsersLocationsModule from '@modules/usersLocations/usersLocations.module';
import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import FileModule from '../file/file.module';
import { NotaryUploadDocumentController } from './notaryUploadDocument.controller';
import NotaryUploadDocumentEntity from './notaryUploadDocument.entity';
import NotaryUploadDocumentResolver from './notaryUploadDocument.resolver';
import NotaryUploadDocumentService from './notaryUploadDocument.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([NotaryUploadDocumentEntity]),
    forwardRef(() => FileModule),
    forwardRef(() => AppointmentModule),
    forwardRef(() => UserModule),
    forwardRef(() => AuthModule),
    forwardRef(() => TransactionModule),
    forwardRef(() => ReturnedDocumentFeedbackModule),
    forwardRef(() => DocumentModule),
    forwardRef(() => NotificationModule),
    forwardRef(() => LoggerModule),
    UsersLocationsModule,
  ],
  exports: [NotaryUploadDocumentService],
  providers: [NotaryUploadDocumentService, NotaryUploadDocumentResolver],
  controllers: [NotaryUploadDocumentController],
})
export default class NotaryUploadDocumentModule {}
