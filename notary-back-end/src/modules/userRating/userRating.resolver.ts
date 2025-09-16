import AbstractResolverFactory from '@common/abstract.resolver';
import { AppointmentConstant, UserConstant } from '@common/constants';
import { UserRatingException } from '@common/constants/error.constant';
import { PageOptionsDto } from '@common/dto/PageOptionsDto';
import { getCurrentUser } from '@common/utils/request-context';
import AppointmentEntity from '@modules/appointment/appointment.entity';
import AppointmentService from '@modules/appointment/appointment.service';
import { UserEntity } from '@modules/user/user.entity';
import { UserService } from '@modules/user/user.service';
import { BadRequestException } from '@nestjs/common/exceptions';
import { Args, Mutation, Parent, Query, ResolveField, Resolver } from '@nestjs/graphql';
import { DeepPartial } from 'typeorm';

import UserRatingArgs from './dto/UserRatingArgs';
import UserRatingInput from './dto/UserRatingInput';
import { UserRatingEntity } from './userRating.entity';
import { UserRatingService } from './userRating.service';
import { getFindAndAverageOfRatingType } from './userRating.type';

const abstractResolver = AbstractResolverFactory(UserRatingEntity, UserRatingArgs, UserRatingInput);
const findAndAverageType = getFindAndAverageOfRatingType(UserRatingEntity);
@Resolver(() => UserRatingEntity)
export default class UserRatingResolver extends abstractResolver {
  constructor(
    private readonly _userRatingService: UserRatingService,
    private readonly _userService: UserService,
    private readonly _appointmentService: AppointmentService,
  ) {
    super(_userRatingService);
  }

  @ResolveField(() => AppointmentEntity)
  async appointment(@Parent() userRating: UserRatingEntity) {
    return this._appointmentService.findById(userRating.appointment);
  }

  @ResolveField(() => UserEntity)
  async ratedUser(@Parent() userRating: UserRatingEntity) {
    return this._userService.findById(userRating.ratedUser);
  }

  @ResolveField(() => UserEntity)
  async raterUser(@Parent() userRating: UserRatingEntity) {
    return this._userService.findById(userRating.raterUser);
  }

  @Query(() => findAndAverageType)
  async getUserRatingByRatedUserId(
    @Args({ name: 'ratedUserId' }) ratedUserId: string,
    @Args({ nullable: true, name: 'pagination' }) pageOptionsDto?: PageOptionsDto,
  ) {
    const user = getCurrentUser();
    const { average } = await this._userRatingService.getAverageRating(ratedUserId);
    pageOptionsDto = pageOptionsDto || new PageOptionsDto();

    const [result, count] = await this._userRatingService.findAndSort({ user, ratedUserId, pageOptionsDto });

    const ratingAverage = +(Math.round(Number(average) * 2) / 2); // format number Round average to nearest .5 decimal
    return new findAndAverageType(result, ratingAverage, count, pageOptionsDto);
  }

  @Mutation(() => UserRatingEntity)
  async ratePartnerAfterJob(@Args('doc', { type: () => UserRatingInput }) doc: DeepPartial<UserRatingEntity>) {
    const user = getCurrentUser();
    try {
      if (user.id === doc.ratedUser) {
        throw new BadRequestException(UserRatingException.DO_NOT_RATE_YOUR_LEFT);
      }

      if (user?.role === UserConstant.RoleType.ADMIN) {
        throw new BadRequestException(UserRatingException.ADMIN_CANNOT_RATE);
      }

      // Check exist
      const userRatings = await this._userRatingService.find({
        appointment: doc.appointment,
        ratedUser: doc.ratedUser,
        raterUser: user.id,
      });
      if (userRatings.length > 0) {
        throw new BadRequestException(UserRatingException.ALREADY_RATE);
      }

      const ratedUser = await this._userService.userRepository.findOne(doc.ratedUser);
      if (!ratedUser) {
        throw new BadRequestException(UserRatingException.CAN_FIND_RATED_USER);
      }

      const appointment = await this._appointmentService.appointmentRepository.findOne(doc.appointment);
      if (!appointment) {
        throw new BadRequestException(UserRatingException.CAN_NOT_FIND_APPOINTMENT);
      }
      if (appointment.status !== AppointmentConstant.AppointmentStatus.COMPLETED) {
        throw new BadRequestException(UserRatingException.CAN_NOT_RATE);
      }

      doc.raterUser = user.id; // Current user is rater.
      if (!doc.review) {
        doc.review = null as any;
      }

      await this._userRatingService.checkRatePermission(user, ratedUser, appointment);
      const newUserRating = await this._userRatingService.create(doc);
      return newUserRating;
    } catch (err) {
      throw new BadRequestException(err.message || UserRatingException.FAILED);
    }
  }
}
