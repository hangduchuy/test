'use strict';

import { ReviewStatusEnum } from '@common/constants/userReview.constant';
import { AbstractDto } from '@common/dto/AbstractDto';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import UserReviewEntity from '../userReview.entity';

export default class UserReviewDto extends AbstractDto {
  @ApiProperty({ enum: ReviewStatusEnum })
  status: ReviewStatusEnum;

  @ApiProperty()
  user: string;

  @ApiProperty()
  createdBy: string;

  @ApiPropertyOptional({ nullable: true })
  details?: string;

  constructor(userReview: UserReviewEntity) {
    super(userReview);

    this.status = userReview.status;
    this.user = userReview.user;
    this.details = userReview.details;
    this.createdBy = userReview.createdBy;
  }
}
