import CompanyModule from '@modules/company/company.module';
import PriceEntity from '@modules/price/price.entity';
import { UserEntity } from '@modules/user/user.entity';
import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import PriceSettingEntity from './priceSetting.entity';
import PriceSettingResolver from './priceSetting.resolver';
import PriceSettingService from './priceSetting.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([PriceSettingEntity, UserEntity]),
    forwardRef(() => CompanyModule),
    forwardRef(() => PriceEntity),
  ],
  exports: [PriceSettingService],
  providers: [PriceSettingService, PriceSettingResolver],
})
export default class PriceSettingModule {}
