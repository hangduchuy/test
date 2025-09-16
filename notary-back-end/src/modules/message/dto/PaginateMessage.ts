import { Paginated } from '@common/utils';
import { ObjectType } from '@nestjs/graphql';

import MessageEntity from '../message.entity';

@ObjectType()
export class PaginateMessage extends Paginated(MessageEntity) {}
