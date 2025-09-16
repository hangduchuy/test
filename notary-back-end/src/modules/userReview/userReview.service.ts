import { AbstractService } from '@common/abstract.service';
import { EmailCategories } from '@common/constants/email.constant';
import { getSectionTitle, ReviewStatusEnum } from '@common/constants/userReview.constant';
import NotificationService from '@modules/notification/notification.service';
import { UserEntity } from '@modules/user/user.entity';
import { UserService } from '@modules/user/user.service';
import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { SparkpostService } from '@shared/services/sparkpost.service';
import { Repository } from 'typeorm';

import UserReviewEntity from './userReview.entity';

@Injectable()
export default class UserReviewService extends AbstractService<UserReviewEntity> {
  constructor(
    @InjectRepository(UserReviewEntity)
    private readonly _userReviewRepository: Repository<UserReviewEntity>,
    private readonly _sparkpostService: SparkpostService,
    private readonly _userService: UserService,
    private readonly _notificationService: NotificationService,
  ) {
    super(_userReviewRepository);
  }

  async createOrUpdateReview(
    targetUser: UserEntity,
    createdUser: UserEntity,
    details: string,
    status: ReviewStatusEnum,
  ): Promise<UserReviewEntity> {
    try {
      // find existing record => decide update | create
      let userReviewRecord = await this.findOne({ user: targetUser.id, createdBy: createdUser.id });
      if (userReviewRecord) {
        userReviewRecord = await this.update({ user: targetUser.id, createdBy: createdUser.id }, { status, details });
      } else {
        const createUserReviewDoc = new UserReviewEntity();
        createUserReviewDoc.user = targetUser.id;
        createUserReviewDoc.createdBy = createdUser.id;
        createUserReviewDoc.details = details;
        createUserReviewDoc.status = status;
        userReviewRecord = await this.create(createUserReviewDoc);
      }

      // send email
      const data: Record<string, unknown> = {};

      if (userReviewRecord.status === ReviewStatusEnum.CHANGE_REQUESTED) {
        data.requestedChanges = {};
        let requested = {};
        try {
          requested = details;
          requested = JSON.parse(details);
        } catch (err) {
          console.error('err', err);
        }

        data.requestedChanges = Object.entries(requested).map(([key, value]: [string, string]) => ({
          section: getSectionTitle(key),
          comment: value,
        }));
      }

      data.username = targetUser.email || targetUser.firstName;

      void this._sparkpostService
        .send(userReviewRecord.status, targetUser.email, data, EmailCategories.PROFILE, targetUser.emailDisable)
        .catch((err: Error) => {
          console.error('Mail not sended', err.message);
        });

      // update user status to ACTIVE if review has been approved
      if (userReviewRecord.status === ReviewStatusEnum.APPROVED) {
        await this._userService.update({ id: targetUser.id }, { isVerified: true });
      }

      this._notificationService.create({
        receiver: targetUser.id,
        title: 'Your profile has been reviewed',
        description: 'Please check your email for detailed information',
      });
      return userReviewRecord;
    } catch (err) {
      throw new InternalServerErrorException(err);
    }
  }
}
