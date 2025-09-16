import { Field, ObjectType } from '@nestjs/graphql';
import { ApiResponseProperty } from '@nestjs/swagger';

@ObjectType()
export class OkResponse {
  @ApiResponseProperty()
  @Field(() => Boolean)
  ok: boolean;
}
