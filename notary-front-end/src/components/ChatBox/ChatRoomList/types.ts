import type { GeneralFunction } from 'types/common';
import type { IChatRoom } from 'types/messages';

export interface IChatRoomCardProps {
  chatRooms?: IChatRoom[];
  refetchChatRoomData: GeneralFunction;
  chatRoom?: IChatRoom;
}
