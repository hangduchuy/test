import AppointmentModule from '@modules/appointment/appointment.module';
import AssignmentModule from '@modules/assignment/assignment.module';
import { ContactModule } from '@modules/contact/contact.module';
import DocumentModule from '@modules/document/document.module';
import FileModule from '@modules/file/file.module';
import InvoiceModule from '@modules/invoice/invoice.module';
import LocationModule from '@modules/location/location.module';
import NegotiationModule from '@modules/negotiation/negotiation.module';
import PriceModule from '@modules/price/price.module';
import TransactionModule from '@modules/transaction/transaction.module';
import TransactionTypeModule from '@modules/transactionType/transactionType.module';
import { UserModule } from '@modules/user/user.module';
import { UserRatingModule } from '@modules/userRating/userRating.module';
import { Module } from '@nestjs/common';

import { DataLoaderService } from './dataloader.service';

@Module({
  imports: [
    UserModule,
    AppointmentModule,
    FileModule,
    PriceModule,
    TransactionTypeModule,
    LocationModule,
    ContactModule,
    InvoiceModule,
    DocumentModule,
    UserRatingModule,
    TransactionModule,
    AssignmentModule,
    NegotiationModule,
  ],
  providers: [DataLoaderService],
  exports: [DataLoaderService],
})
export class DataLoaderModule {}
