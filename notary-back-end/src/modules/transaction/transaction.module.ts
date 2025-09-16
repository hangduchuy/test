import AppointmentModule from '@modules/appointment/appointment.module';
import ChatRelationModule from '@modules/chatRelation/chatRelation.module';
import CompanyModule from '@modules/company/company.module';
import FileModule from '@modules/file/file.module';
import InvoiceModule from '@modules/invoice/invoice.module';
import LocationModule from '@modules/location/location.module';
import LoggerModule from '@modules/logger/logger.module';
import NotificationModule from '@modules/notification/notification.module';
import PaymentModule from '@modules/payment/payment.module';
import PriceModule from '@modules/price/price.module';
import PriceSettingModule from '@modules/priceSetting/priceSetting.module';
import ServiceTypeModule from '@modules/serviceType/serviceType.module';
import TransactionTypeModule from '@modules/transactionType/transactionType.module';
import { UserModule } from '@modules/user/user.module';
import UsersLocationsModule from '@modules/usersLocations/usersLocations.module';
import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import TransactionEntity from './transaction.entity';
import TransactionResolver from './transaction.resolver';
import TransactionService from './transaction.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([TransactionEntity]),
    forwardRef(() => UserModule),
    PriceSettingModule,
    forwardRef(() => AppointmentModule),
    NotificationModule,
    forwardRef(() => PaymentModule),
    forwardRef(() => InvoiceModule),
    forwardRef(() => ServiceTypeModule),
    forwardRef(() => TransactionTypeModule),
    UsersLocationsModule,
    LocationModule,
    forwardRef(() => CompanyModule),
    forwardRef(() => LoggerModule),
    forwardRef(() => ChatRelationModule),
    forwardRef(() => FileModule),
    forwardRef(() => PriceModule),
    TransactionTypeModule,
  ],
  exports: [TransactionService],
  providers: [TransactionService, TransactionResolver],
})
export default class TransactionModule {}
