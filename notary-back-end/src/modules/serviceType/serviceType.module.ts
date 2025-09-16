import PriceSettingModule from '@modules/priceSetting/priceSetting.module';
import TransactionModule from '@modules/transaction/transaction.module';
import TransactionTypeModule from '@modules/transactionType/transactionType.module';
import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import ServiceTypeEntity from './serviceType.entity';
import ServiceTypeResolver from './serviceType.resolver';
import ServiceTypeService from './serviceType.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([ServiceTypeEntity]),
    PriceSettingModule,
    forwardRef(() => TransactionTypeModule),
    forwardRef(() => TransactionModule),
  ],
  exports: [ServiceTypeService],
  providers: [ServiceTypeService, ServiceTypeResolver],
})
export default class ServiceTypeModule {}
