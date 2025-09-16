import NotificationModule from '@modules/notification/notification.module';
import { UserModule } from '@modules/user/user.module';
import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import UserReviewEntity from './userReview.entity';
import UserReviewResolver from './userReview.resolver';
import UserReviewService from './userReview.service';

@Module({
  imports: [TypeOrmModule.forFeature([UserReviewEntity]), forwardRef(() => UserModule), NotificationModule],
  exports: [UserReviewService],
  providers: [UserReviewService, UserReviewResolver],
})
export default class UserReviewModule {}
