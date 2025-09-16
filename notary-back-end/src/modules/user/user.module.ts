import AppointmentModule from '@modules/appointment/appointment.module';
import AssignmentModule from '@modules/assignment/assignment.module';
import CompanyModule from '@modules/company/company.module';
import InvoiceModule from '@modules/invoice/invoice.module';
import LocationModule from '@modules/location/location.module';
import MessageModule from '@modules/message/message.module';
import NotificationModule from '@modules/notification/notification.module';
import PaymentModule from '@modules/payment/payment.module';
import PriceSettingModule from '@modules/priceSetting/priceSetting.module';
import TokenModule from '@modules/token/token.module';
import TransactionModule from '@modules/transaction/transaction.module';
import { UserRatingModule } from '@modules/userRating/userRating.module';
import UserReviewModule from '@modules/userReview/userReview.module';
import UsersLocationsModule from '@modules/usersLocations/usersLocations.module';
import UserToGroupModule from '@modules/userToGroup/userToGroup.module';
import WorktimeModule from '@modules/worktime/worktime.module';
import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuthModule } from '../auth/auth.module';
import { ContactModule } from '../contact/contact.module';
import DocumentModule from '../document/document.module';
import { EmailModule } from '../email/email.module';
import FileModule from '../file/file.module';
import { WorkdayModule } from '../workday/workday.module';
import { UserFavoriteModule } from './../userFavorite/userFavorite.module';
import { UserEntity } from './user.entity';
// import { UserController } from './user.controller';
import { UsersResolver } from './user.resolver';
import { UserService } from './user.service';

@Module({
  imports: [
    forwardRef(() => AuthModule),
    TypeOrmModule.forFeature([UserEntity]),
    ContactModule,
    forwardRef(() => DocumentModule),
    EmailModule,
    forwardRef(() => FileModule),
    WorkdayModule,
    WorktimeModule,
    UserReviewModule,
    forwardRef(() => TransactionModule),
    UserToGroupModule,
    forwardRef(() => AppointmentModule),
    forwardRef(() => CompanyModule),
    forwardRef(() => PaymentModule),
    forwardRef(() => InvoiceModule),
    PriceSettingModule,
    TokenModule,
    forwardRef(() => AssignmentModule),
    forwardRef(() => NotificationModule),
    forwardRef(() => UsersLocationsModule),
    LocationModule,
    forwardRef(() => MessageModule),
    forwardRef(() => UserFavoriteModule),
    forwardRef(() => UserRatingModule),
  ],
  // controllers: [UserController],
  exports: [UserService],
  providers: [UserService, UsersResolver],
})
export class UserModule {}
