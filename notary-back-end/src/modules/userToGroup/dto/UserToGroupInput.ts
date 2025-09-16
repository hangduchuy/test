import AbstractInput from '@common/dto/AbstractInput';
import { InputType } from '@nestjs/graphql';

@InputType('UserToGroupInput')
export default class UserToGroupInput extends AbstractInput {}
