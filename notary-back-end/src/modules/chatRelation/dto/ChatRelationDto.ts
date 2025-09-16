'use strict';

import { AbstractDto } from '@common/dto/AbstractDto';

import type ChatRelationEntity from '../chatRelation.entity';

export default class ChatRelationDto extends AbstractDto {
  user: unknown;

  chatRoom: unknown;

  leftTime: Date;

  constructor(chatRelation: ChatRelationEntity) {
    super(chatRelation);
    this.user = chatRelation.user;
    this.chatRoom = chatRelation.chatRoom;
    this.leftTime = chatRelation.leftTime;
  }
}
