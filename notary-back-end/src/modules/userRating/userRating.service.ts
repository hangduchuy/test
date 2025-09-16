import { AbstractService } from '@common/abstract.service';
import { UserConstant } from '@common/constants';
import { UserRatingException } from '@common/constants/error.constant';
import { PageOptionsDto } from '@common/dto/PageOptionsDto';
import AppointmentEntity from '@modules/appointment/appointment.entity';
import TransactionService from '@modules/transaction/transaction.service';
import { UserEntity } from '@modules/user/user.entity';
import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import DataLoader from 'dataloader';
import groupBy from 'lodash/groupBy';
import { Repository } from 'typeorm';

import { UserRatingEntity } from './userRating.entity';

@Injectable()
export class UserRatingService extends AbstractService<UserRatingEntity> {
  constructor(
    @InjectRepository(UserRatingEntity)
    public readonly userRatingRepository: Repository<UserRatingEntity>,
    private readonly _transactionService: TransactionService,
  ) {
    super(userRatingRepository);
  }

  async checkRatePermission(
    raterUser: UserEntity,
    ratedUser: UserEntity,
    appointment: AppointmentEntity,
  ): Promise<void> {
    // Validate rate permission
    switch (raterUser.role) {
      case UserConstant.RoleType.NOTARY: {
        if (ratedUser.role !== UserConstant.RoleType.CLIENT) {
          throw new BadRequestException(UserRatingException.NOTARY_ONLY_CAN_RATE_CLIENT);
        }
        break;
      }
      case UserConstant.RoleType.CLIENT: {
        if (ratedUser.role !== UserConstant.RoleType.NOTARY) {
          throw new BadRequestException(UserRatingException.CLIENT_ONLY_CAN_RATE_NOTARY);
        }
        const transaction = await this._transactionService.findById(appointment.transaction, {
          relations: ['assigners'],
        });
        if (!transaction) {
          throw new BadRequestException(UserRatingException.RATING_ERROR);
        }
        const isAssignedUser =
          transaction.assigners && transaction.assigners.some((assigner) => assigner.id === raterUser.id);
        if (!isAssignedUser) {
          throw new BadRequestException(UserRatingException.CURRENT_USER_NOT_BELONG_TO_THE_ASSIGNMENT);
        }
        break;
      }
      case UserConstant.RoleType.SIGNATORY: {
        if (ratedUser.role !== UserConstant.RoleType.NOTARY) {
          throw new BadRequestException(UserRatingException.CLIENT_ONLY_CAN_RATE_NOTARY);
        }
      }
    }
  }

  async getAverageRating(ratedUserId: string): Promise<{ average: number | undefined }> {
    return this.userRatingRepository
      .createQueryBuilder('userRating')
      .innerJoin('userRating.ratedUser', 'user')
      .where('userRating.ratedUser = :ratedUserId', { ratedUserId })
      .select('AVG(userRating.rating)', 'average')
      .getRawOne<{ average: number }>();
  }

  /**
   * Find and Sort ratings of current user to top
   * @param user UserEntity
   * @param ratedUserId string
   * @param pageOptionsDto PageOptionsDto
   * @returns [UserRatingEntity[], count]
   */
  async findAndSort({
    user,
    ratedUserId,
    pageOptionsDto,
  }: {
    user: UserEntity;
    ratedUserId: string;
    pageOptionsDto: PageOptionsDto;
  }): Promise<[UserRatingEntity[], number]> {
    return this.userRatingRepository
      .createQueryBuilder('userRating')
      .setParameter('currentUserId', user.id)
      .addSelect('CASE WHEN(userRating.raterUser = :currentUserId) THEN 0 ELSE 1 END', 'rank')
      .innerJoin('userRating.raterUser', 'user')
      .where('userRating.ratedUser = :ratedUserId', { ratedUserId })
      .orderBy('rank')
      .addOrderBy('userRating.createdAt', 'DESC')
      .take(pageOptionsDto.take)
      .skip(pageOptionsDto.skip)
      .getManyAndCount();
  }

  createLoader() {
    return {
      resolverRatings: new DataLoader(async (appointmentIds: string[]) => {
        const result = await this.userRatingRepository.findByIds(appointmentIds);
        const resultGroupBy = groupBy(result, 'id');
        return appointmentIds.map((id) => {
          return resultGroupBy[id];
        });
      }),
    };
  }
}
