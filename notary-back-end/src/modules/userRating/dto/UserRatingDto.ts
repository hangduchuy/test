import { AbstractDto } from '@common/dto/AbstractDto';

import type { UserRatingEntity } from '../userRating.entity';

export default class UserRatingDto extends AbstractDto {
  appointment: string;

  ratedUser: string;

  raterUser?: string;

  rating: number;

  review?: string;

  constructor(userRating: UserRatingEntity) {
    super(userRating);

    this.appointment = userRating.appointment;
    this.ratedUser = userRating.ratedUser;
    this.raterUser = userRating.raterUser;
    this.rating = userRating.rating;
    this.review = userRating.review;
  }
}
