import AbstractInput from '@common/dto/AbstractInput';
import { InputType } from '@nestjs/graphql';

@InputType('LoggerInput')
export default class LoggerInput extends AbstractInput {}
