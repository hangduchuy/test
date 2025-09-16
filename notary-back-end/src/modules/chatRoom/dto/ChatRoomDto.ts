'use strict';

import { AbstractDto } from '@common/dto/AbstractDto';

import type ChatRoomEntity from '../chatRoom.entity';

export default class ChatRoomDto extends AbstractDto {
  lastMessage: unknown;

  unreadMessagesCount: number;

  constructor(chatRoom: ChatRoomEntity) {
    super(chatRoom);
    this.lastMessage = chatRoom.lastMessage;
    this.unreadMessagesCount = chatRoom.unreadMessagesCount ?? 0;
  }
}
