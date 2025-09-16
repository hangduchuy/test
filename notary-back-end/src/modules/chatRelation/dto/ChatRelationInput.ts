import AbstractInput from '@common/dto/AbstractInput';
import { InputType } from '@nestjs/graphql';

@InputType('ChatRelationInput')
export default class ChatRelationInput extends AbstractInput {
  user: string;

  chatRoom: string;

  leftTime: Date;
}
