import AppointmentModule from '@modules/appointment/appointment.module';
import PriceSettingModule from '@modules/priceSetting/priceSetting.module';
import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import PriceEntity from './price.entity';
import PriceResolver from './price.resolver';
import PriceService from './price.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([PriceEntity]),
    forwardRef(() => PriceSettingModule),
    forwardRef(() => AppointmentModule),
  ],
  providers: [PriceService, PriceResolver],
  exports: [PriceService],
})
export default class PriceModule {}
