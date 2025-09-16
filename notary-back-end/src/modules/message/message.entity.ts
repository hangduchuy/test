import { AbstractEntity } from '@common/abstract.entity';
import { MessageStatusEnum } from '@common/constants/message.constant';
import ChatRoomEntity from '@modules/chatRoom/chatRoom.entity';
import SignedUrlDto from '@modules/file/dto/SignedUrlFileDto';
import FileEntity from '@modules/file/file.entity';
import { UserEntity } from '@modules/user/user.entity';
import { Field, ObjectType, registerEnumType } from '@nestjs/graphql';
import { Column, CreateDateColumn, Entity, JoinTable, ManyToMany, ManyToOne, UpdateDateColumn } from 'typeorm';

registerEnumType(MessageStatusEnum, { name: 'MessageStatusEnum' });
@Entity({ name: 'messages' })
@ObjectType('Message')
export default class MessageEntity extends AbstractEntity {
  @Field(() => String) // this is special case when transfer data between redis pubsub and graphql query
  @CreateDateColumn({
    type: 'timestamp with time zone',
    name: 'created_at',
  })
  declare createdAt: Date;

  @Field(() => String)
  @UpdateDateColumn({
    type: 'timestamp without time zone',
    name: 'updated_at',
  })
  declare updatedAt: Date;

  @Field(() => MessageStatusEnum)
  @Column({
    type: 'enum',
    enum: MessageStatusEnum,
    default: MessageStatusEnum.UNREAD,
    enumName: 'message_status_enum',
  })
  status: MessageStatusEnum;

  @Field()
  @Column()
  message: string;

  @Field(() => [FileEntity], { nullable: true })
  @ManyToMany(() => FileEntity, (file) => file.messages)
  @JoinTable({ name: 'messages_files' })
  files: FileEntity[];

  @Field(() => UserEntity)
  @Column({ name: 'from_id' })
  @ManyToOne(() => UserEntity, (user) => user.sendMessages)
  from: unknown;

  @Field(() => ChatRoomEntity)
  @Column({ name: 'chat_room_id' })
  @ManyToOne(() => ChatRoomEntity, (chatRoom) => chatRoom.messages)
  chatRoom: unknown;

  @Field(() => UserEntity, { nullable: true })
  to: unknown; // this only appear when sending notification

  @Field(() => [SignedUrlDto], { nullable: true })
  fileList: unknown;

  receiver: string;

  // TODO: should be in response DTO
  @Field({ nullable: true })
  displayId?: string;
}
