import AppointmentEntity from '@modules/appointment/appointment.entity';
import AssignmentModule from '@modules/assignment/assignment.module';
import PriceModule from '@modules/price/price.module';
import { UserModule } from '@modules/user/user.module';
import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import NegotiationEntity from './negotiation.entity';
import NegotiationResolver from './negotiation.resolver';
import NegotiationService from './negotiation.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([NegotiationEntity, AppointmentEntity]),
    forwardRef(() => AssignmentModule),
    UserModule,
    PriceModule,
  ],
  providers: [NegotiationService, NegotiationResolver],
  exports: [NegotiationService],
})
export default class NegotiationModule {}
