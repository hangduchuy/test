import { MessageStatusEnum } from '@common/constants/message.constant';
import AbstractArgs from '@common/dto/AbstractArgs';
import { ArgsType, Field } from '@nestjs/graphql';

@ArgsType()
export default class MessageArgs extends AbstractArgs {
  @Field(() => MessageStatusEnum, { nullable: true })
  status: MessageStatusEnum;

  @Field({ nullable: true })
  message: string;

  @Field({ nullable: true })
  from: string;

  @Field({ nullable: true })
  appointment: string;
}
