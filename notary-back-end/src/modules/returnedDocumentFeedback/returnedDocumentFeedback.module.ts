import AppointmentModule from '@modules/appointment/appointment.module';
import FileModule from '@modules/file/file.module';
import NotaryUploadDocumentModule from '@modules/notaryUploadDocument/notaryUploadDocument.module';
import NotificationModule from '@modules/notification/notification.module';
import { UserModule } from '@modules/user/user.module';
import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { NotaryUploadDocumentController } from './returnedDocumentFeedback.controller';
import ReturnedDocumentFeedbackEntity from './returnedDocumentFeedback.entity';
import ReturnedDocumentFeedbackResolver from './returnedDocumentFeedback.resolver';
import ReturnedDocumentFeedbackService from './returnedDocumentFeedback.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([ReturnedDocumentFeedbackEntity]),
    forwardRef(() => FileModule),
    forwardRef(() => NotaryUploadDocumentModule),
    forwardRef(() => AppointmentModule),
    NotificationModule,
    UserModule,
  ],
  exports: [ReturnedDocumentFeedbackService],
  controllers: [NotaryUploadDocumentController],
  providers: [ReturnedDocumentFeedbackService, ReturnedDocumentFeedbackResolver],
})
export class ReturnedDocumentFeedbackModule {}
