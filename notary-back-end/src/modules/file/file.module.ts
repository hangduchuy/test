import AppointmentModule from '@modules/appointment/appointment.module';
import CompanyModule from '@modules/company/company.module';
import DocumentModule from '@modules/document/document.module';
import LoggerModule from '@modules/logger/logger.module';
import MessageModule from '@modules/message/message.module';
import { ReturnedDocumentFeedbackModule } from '@modules/returnedDocumentFeedback/returnedDocumentFeedback.module';
import TransactionModule from '@modules/transaction/transaction.module';
import { UserModule } from '@modules/user/user.module';
import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import FileEntity from './file.entity';
import FileResolver from './file.resolver';
import FileService from './file.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([FileEntity]),
    forwardRef(() => UserModule),
    forwardRef(() => CompanyModule),
    forwardRef(() => DocumentModule),
    forwardRef(() => AppointmentModule),
    forwardRef(() => TransactionModule),
    forwardRef(() => LoggerModule),
    forwardRef(() => MessageModule),
    forwardRef(() => ReturnedDocumentFeedbackModule),
  ],
  exports: [FileService],
  providers: [FileService, FileResolver],
})
export default class FileModule {}
