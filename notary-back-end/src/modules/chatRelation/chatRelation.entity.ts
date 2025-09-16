import { AbstractEntity } from '@common/abstract.entity';
import ChatRoomEntity from '@modules/chatRoom/chatRoom.entity';
import { UserEntity } from '@modules/user/user.entity';
import { Field, GraphQLISODateTime, ObjectType } from '@nestjs/graphql';
import { Column, Entity, ManyToOne } from 'typeorm';

@Entity({ name: 'chat_relations' })
@ObjectType('ChatRelation')
export default class ChatRelationEntity extends AbstractEntity {
  @Column({ name: 'user_id' })
  @ManyToOne(() => UserEntity, (user) => user.chatRelations)
  user: unknown;

  @Column({ name: 'chat_room_id' })
  @ManyToOne(() => ChatRoomEntity, (chatRoom) => chatRoom.chatRelations)
  chatRoom: unknown;

  @Column({
    type: 'timestamp with time zone',
    name: 'leftTime',
    nullable: true,
  })
  @Field(() => GraphQLISODateTime, { nullable: true })
  leftTime: Date;
}
