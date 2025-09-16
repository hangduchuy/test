import CompanyModule from '@modules/company/company.module';
import InvoiceModule from '@modules/invoice/invoice.module';
import InvoiceDetailModule from '@modules/invoiceDetail/invoiceDetail.module';
import NotificationModule from '@modules/notification/notification.module';
import TransactionModule from '@modules/transaction/transaction.module';
import { UserModule } from '@modules/user/user.module';
import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import PaymentEntity from './payment.entity';
import PaymentResolver from './payment.resolver';
import PaymentService from './payment.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([PaymentEntity]),
    forwardRef(() => TransactionModule),
    forwardRef(() => UserModule),
    forwardRef(() => InvoiceModule),
    InvoiceDetailModule,
    NotificationModule,
    forwardRef(() => CompanyModule),
  ],
  exports: [PaymentService],
  providers: [PaymentService, PaymentResolver],
})
export default class PaymentModule {}
