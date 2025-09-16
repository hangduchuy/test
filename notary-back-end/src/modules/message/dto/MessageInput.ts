import { MessageStatusEnum } from '@common/constants/message.constant';
import AbstractInput from '@common/dto/AbstractInput';
import { Field, InputType } from '@nestjs/graphql';

@InputType('MessageInput')
export default class MessageInput extends AbstractInput {
  @Field(() => MessageStatusEnum, { nullable: true })
  status: MessageStatusEnum;

  @Field({ nullable: true })
  message: string;

  @Field({ nullable: true })
  from: string;

  @Field({ nullable: true })
  appointment: string;
}
