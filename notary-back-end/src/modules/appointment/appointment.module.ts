import AssignmentModule from '@modules/assignment/assignment.module';
import ChatRelationEntity from '@modules/chatRelation/chatRelation.entity';
import ChatRelationModule from '@modules/chatRelation/chatRelation.module';
import ChatRoomModule from '@modules/chatRoom/chatRoom.module';
import CompanyModule from '@modules/company/company.module';
import DocumentModule from '@modules/document/document.module';
import FileModule from '@modules/file/file.module';
import InvoiceModule from '@modules/invoice/invoice.module';
import InvoiceDetailModule from '@modules/invoiceDetail/invoiceDetail.module';
import LoggerModule from '@modules/logger/logger.module';
import MessageModule from '@modules/message/message.module';
import NotaryUploadDocumentModule from '@modules/notaryUploadDocument/notaryUploadDocument.module';
import NotificationModule from '@modules/notification/notification.module';
import PaymentModule from '@modules/payment/payment.module';
import PriceModule from '@modules/price/price.module';
import TransactionEntity from '@modules/transaction/transaction.entity';
import TransactionModule from '@modules/transaction/transaction.module';
import TransactionTypeEntity from '@modules/transactionType/transactionType.entity';
import TransactionTypeModule from '@modules/transactionType/transactionType.module';
import { UserModule } from '@modules/user/user.module';
import { UserRatingModule } from '@modules/userRating/userRating.module';
import UsersLocationsModule from '@modules/usersLocations/usersLocations.module';
import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { UserEntity } from '../user/user.entity';
import AppointmentEntity from './appointment.entity';
import AppointmentResolver from './appointment.resolver';
import AppointmentService from './appointment.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      AppointmentEntity,
      UserEntity,
      TransactionTypeEntity,
      TransactionEntity,
      ChatRelationEntity,
    ]),
    forwardRef(() => AssignmentModule),
    forwardRef(() => TransactionModule),
    PaymentModule,
    NotificationModule,
    forwardRef(() => InvoiceModule),
    forwardRef(() => UserModule),
    forwardRef(() => InvoiceDetailModule),
    forwardRef(() => DocumentModule),
    forwardRef(() => FileModule),
    UsersLocationsModule,
    LoggerModule,
    forwardRef(() => ChatRoomModule),
    forwardRef(() => ChatRelationModule),
    forwardRef(() => MessageModule),
    forwardRef(() => CompanyModule),
    forwardRef(() => UserRatingModule),
    forwardRef(() => TransactionTypeModule),
    forwardRef(() => NotaryUploadDocumentModule),
    forwardRef(() => PriceModule),
  ],
  exports: [AppointmentService],
  providers: [AppointmentService, AppointmentResolver],
})
export default class AppointmentModule {}
