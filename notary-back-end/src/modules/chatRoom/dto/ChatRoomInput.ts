import AbstractInput from '@common/dto/AbstractInput';
import { InputType } from '@nestjs/graphql';

@InputType('ChatRoomInput')
export default class ChatRoomInput extends AbstractInput {}
