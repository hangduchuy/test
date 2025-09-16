import { Paginated } from '@common/utils';
import { ObjectType } from '@nestjs/graphql';

import ChatRoomEntity from '../chatRoom.entity';

@ObjectType()
export class ChatRoomPagination extends Paginated(ChatRoomEntity) {}
