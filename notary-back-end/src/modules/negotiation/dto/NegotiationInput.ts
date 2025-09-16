import { NegotiationStatus } from '@common/constants/negotiation.constant';
import AbstractInput from '@common/dto/AbstractInput';
import { Field, InputType } from '@nestjs/graphql';

@InputType('NegotiationInput')
export default class NegotiationInput extends AbstractInput {
  @Field()
  assignment: string;

  @Field(() => NegotiationStatus, { nullable: true })
  status: NegotiationStatus;

  @Field({ nullable: true })
  desiredPrice?: number;

  @Field({ nullable: true })
  message?: string;
}
