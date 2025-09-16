import AppointmentModule from '@modules/appointment/appointment.module';
import TransactionModule from '@modules/transaction/transaction.module';
import { UserModule } from '@modules/user/user.module';
import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { UserRatingEntity } from './userRating.entity';
import UserRatingResolver from './userRating.resolver';
import { UserRatingService } from './userRating.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([UserRatingEntity]),
    forwardRef(() => UserModule),
    forwardRef(() => AppointmentModule),
    forwardRef(() => TransactionModule),
  ],
  exports: [UserRatingService],
  providers: [UserRatingResolver, UserRatingService],
})
export class UserRatingModule {}
