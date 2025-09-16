import AppointmentModule from '@modules/appointment/appointment.module';
import FileModule from '@modules/file/file.module';
import InvoiceModule from '@modules/invoice/invoice.module';
import LocationModule from '@modules/location/location.module';
import PaymentModule from '@modules/payment/payment.module';
import PriceSettingModule from '@modules/priceSetting/priceSetting.module';
import ServiceTypeModule from '@modules/serviceType/serviceType.module';
import TransactionModule from '@modules/transaction/transaction.module';
import TransactionTypeModule from '@modules/transactionType/transactionType.module';
import { UserModule } from '@modules/user/user.module';
import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import CompanyEntity from './company.entity';
import CompanyResolver from './company.resolver';
import CompanyService from './company.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([CompanyEntity]),
    ServiceTypeModule,
    FileModule,
    forwardRef(() => LocationModule),
    forwardRef(() => PriceSettingModule),
    forwardRef(() => TransactionModule),
    TransactionTypeModule,
    forwardRef(() => UserModule),
    forwardRef(() => PaymentModule),
    forwardRef(() => InvoiceModule),
    forwardRef(() => AppointmentModule),
  ],
  exports: [CompanyService],
  providers: [CompanyService, CompanyResolver],
})
export default class CompanyModule {}
