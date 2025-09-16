import AbstractResolverFactory from '@common/abstract.resolver';
import { RoleType } from '@common/constants/user.constant';
import { getCurrentUser } from '@common/utils/request-context';
import { Roles } from '@decorators/roles.decorator';
import { RolesGuard } from '@guards/roles.guard';
import { InternalServerErrorException, UseGuards } from '@nestjs/common';
import {
  Args,
  Mutation,
  //  Parent,
  //  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import { DeepPartial } from 'typeorm';

import { UserService } from '../user/user.service';
import UserReviewArgs from './dto/UserReviewArgs';
import UserReviewDto from './dto/UserReviewDto';
import UserReviewInput from './dto/UserReviewInput';
import UserReviewEntity from './userReview.entity';
import UserReviewService from './userReview.service';

@Resolver(() => UserReviewEntity)
export default class UserReviewResolver extends AbstractResolverFactory(
  UserReviewEntity,
  UserReviewArgs,
  UserReviewInput,
) {
  constructor(
    private readonly _userReviewService: UserReviewService,
    private readonly _userService: UserService,
  ) {
    super(_userReviewService);
  }

  @UseGuards(RolesGuard)
  @Roles(RoleType.ADMIN)
  @Mutation(() => UserReviewEntity)
  async createOrUpdateReview(
    @Args('reviewInput', { type: () => UserReviewInput }) userReviewData: DeepPartial<UserReviewInput>,
  ) {
    const user = getCurrentUser();
    try {
      const targetUser = await this._userService.findOne({ id: userReviewData.user });
      const createdUser = await this._userService.findOne({ id: user.id });

      return await this._userReviewService.createOrUpdateReview(
        targetUser,
        createdUser,
        userReviewData!.details!,
        userReviewData.status!,
      );
    } catch (err) {
      throw new InternalServerErrorException(err);
    }
  }

  @UseGuards(RolesGuard)
  @Roles(RoleType.ADMIN)
  @Mutation(() => [UserReviewEntity])
  async createOrUpdateManyReviews(
    @Args('reviewInputs', { type: () => [UserReviewInput] }) userReviewDatas: DeepPartial<UserReviewInput[]>,
  ) {
    const user = getCurrentUser();
    try {
      const results: UserReviewDto[] = [];
      for (const userReviewData of userReviewDatas) {
        const targetUser = await this._userService.findOne({ id: userReviewData!.user });
        const createdUser = await this._userService.findOne({ id: user.id });

        results.push(
          await this._userReviewService.createOrUpdateReview(
            targetUser,
            createdUser,
            userReviewData!.details!,
            userReviewData!.status!,
          ),
        );
      }
      return results;
    } catch (err) {
      throw new InternalServerErrorException(err);
    }
  }
}
