import { AbstractEntity } from '@common/abstract.entity';
import AppointmentEntity from '@modules/appointment/appointment.entity';
import ChatRelationEntity from '@modules/chatRelation/chatRelation.entity';
import MessageEntity from '@modules/message/message.entity';
import { Field, ObjectType } from '@nestjs/graphql';
import { Entity, OneToMany, OneToOne } from 'typeorm';

@Entity({ name: 'chat_rooms' })
@ObjectType('ChatRoom')
export default class ChatRoomEntity extends AbstractEntity {
  @OneToOne(() => AppointmentEntity, (appointment) => appointment.chatRoom)
  appointment: AppointmentEntity;

  @OneToMany(() => ChatRelationEntity, (chatRelation) => chatRelation.chatRoom)
  chatRelations: ChatRelationEntity[];

  @OneToMany(() => MessageEntity, (message) => message.chatRoom)
  messages: MessageEntity[];

  lastMessage?: unknown;

  @Field()
  unreadMessagesCount?: number;
}
