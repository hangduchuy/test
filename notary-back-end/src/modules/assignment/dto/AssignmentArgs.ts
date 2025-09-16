import { AssignmentStatus } from '@common/constants/assignment.constant';
import AbstractArgs from '@common/dto/AbstractArgs';
import { ArgsType, Field } from '@nestjs/graphql';

@ArgsType()
export default class AssignmentArgs extends AbstractArgs {
  @Field(() => AssignmentStatus, { nullable: true })
  status: AssignmentStatus;

  @Field({ nullable: true })
  notary: string;

  @Field({ nullable: true })
  appointment: string;
}
