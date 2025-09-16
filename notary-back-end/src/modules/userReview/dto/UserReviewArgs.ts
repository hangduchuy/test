import AbstractArgs from '@common/dto/AbstractArgs';
import { ArgsType } from '@nestjs/graphql';

@ArgsType()
export default class UserReviewArgs extends AbstractArgs {}
