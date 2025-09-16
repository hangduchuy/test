import { NegotiationStatus } from '@common/constants/negotiation.constant';
import AbstractArgs from '@common/dto/AbstractArgs';
import { ArgsType, Field } from '@nestjs/graphql';

import NegotiationSortFields from './NegotiationSortFields';

@ArgsType()
export default class NegotiationArgs extends AbstractArgs {
  @Field({ nullable: true })
  assignment?: string;

  @Field(() => NegotiationStatus, { nullable: true })
  status?: NegotiationStatus;

  @Field({ nullable: true })
  user?: string;

  @Field({ nullable: true })
  desiredPrice?: number;

  @Field({ nullable: true })
  message?: string;

  @Field({ nullable: true })
  order?: NegotiationSortFields;
}
