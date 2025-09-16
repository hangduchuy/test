import PriceSettingModule from '@modules/priceSetting/priceSetting.module';
import ServiceTypeModule from '@modules/serviceType/serviceType.module';
import TransactionModule from '@modules/transaction/transaction.module';
import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import TransactionTypeEntity from './transactionType.entity';
import TransactionTypeResolver from './transactionType.resolver';
import TransactionTypeService from './transactionType.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([TransactionTypeEntity]),
    PriceSettingModule,
    forwardRef(() => ServiceTypeModule),
    forwardRef(() => TransactionModule),
  ],
  exports: [TransactionTypeService],
  providers: [TransactionTypeService, TransactionTypeResolver],
})
export default class TransactionTypeModule {}
