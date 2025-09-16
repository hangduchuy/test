import { Field, InputType } from '@nestjs/graphql';
import { IsUUID } from 'class-validator';

@InputType()
export class CreateAssignmentInput {
  @Field(() => String)
  @IsUUID()
  notaryId: string;

  @Field()
  @IsUUID()
  appointmentId: string;
}
