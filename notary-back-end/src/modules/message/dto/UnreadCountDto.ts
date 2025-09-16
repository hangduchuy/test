import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class UnreadCountDto {
  @Field()
  chatRoomId: string;

  @Field()
  unreadCount: number;
}
