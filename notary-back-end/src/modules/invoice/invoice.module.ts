import AppointmentModule from '@modules/appointment/appointment.module';
import CompanyModule from '@modules/company/company.module';
import InvoiceDetailModule from '@modules/invoiceDetail/invoiceDetail.module';
import NotificationModule from '@modules/notification/notification.module';
import PaymentModule from '@modules/payment/payment.module';
import TransactionModule from '@modules/transaction/transaction.module';
import { UserModule } from '@modules/user/user.module';
import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import InvoiceEntity from './invoice.entity';
import InvoiceResolver from './invoice.resolver';
import InvoiceService from './invoice.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([InvoiceEntity]),
    forwardRef(() => AppointmentModule),
    forwardRef(() => PaymentModule),
    forwardRef(() => TransactionModule),
    forwardRef(() => UserModule),
    InvoiceDetailModule,
    NotificationModule,
    forwardRef(() => CompanyModule),
  ],
  exports: [InvoiceService],
  providers: [InvoiceService, InvoiceResolver],
})
export default class InvoiceModule {}
