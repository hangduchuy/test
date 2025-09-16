import { AssignmentStatus } from '@common/constants/assignment.constant';
import AbstractInput from '@common/dto/AbstractInput';
import { Field, InputType } from '@nestjs/graphql';

@InputType('AssignmentInput')
export default class AssignmentInput extends AbstractInput {
  @Field(() => AssignmentStatus, { nullable: true })
  status: AssignmentStatus;

  @Field({ nullable: true })
  notary: string;

  @Field({ nullable: true })
  appointment: string;
}
