import AppointmentEntity from '@modules/appointment/appointment.entity';
import AppointmentModule from '@modules/appointment/appointment.module';
import LoggerModule from '@modules/logger/logger.module';
import NegotiationModule from '@modules/negotiation/negotiation.module';
import NotificationModule from '@modules/notification/notification.module';
import PriceModule from '@modules/price/price.module';
import PriceSettingEntity from '@modules/priceSetting/priceSetting.entity';
import PriceSettingModule from '@modules/priceSetting/priceSetting.module';
import TransactionEntity from '@modules/transaction/transaction.entity';
import { UserEntity } from '@modules/user/user.entity';
import { UserModule } from '@modules/user/user.module';
import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import AssignmentEntity from './assignment.entity';
import AssignmentResolver from './assignment.resolver';
import AssignmentService from './assignment.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([AssignmentEntity, UserEntity, AppointmentEntity, TransactionEntity, PriceSettingEntity]),
    forwardRef(() => AppointmentModule),
    NotificationModule,
    PriceSettingModule,
    LoggerModule,
    forwardRef(() => UserModule),
    PriceModule,
    forwardRef(() => NegotiationModule),
  ],
  exports: [AssignmentService],
  providers: [AssignmentService, AssignmentResolver],
})
export default class AssignmentModule {}
