 
'use strict';

import type { MessageStatusEnum } from '@common/constants/message.constant';
import { AbstractDto } from '@common/dto/AbstractDto';
import FileDto from '@modules/file/dto/FileDto';
import { UserDto } from '@modules/user/dto/UserDto';
import type { UserEntity } from '@modules/user/user.entity';

import type MessageEntity from '../message.entity';

export default class MessageDto extends AbstractDto {
  createdAt: Date; // actual will return string

  updatedAt: Date;

  status: MessageStatusEnum;

  message: string;

  from: unknown;

  chatRoom: unknown;

  fileList: unknown;

  to: unknown;

  receiver: string;

  files: unknown;

  constructor(message: MessageEntity) {
    super(message);

    // special case while transfer date time data between redis pubsub and normal query
    this.createdAt =
      typeof message.createdAt === 'string'
        ? (message.createdAt as Date)
        : ((message.createdAt.toISOString() as unknown) as Date);
    this.updatedAt =
      typeof message.updatedAt === 'string'
        ? (message.updatedAt as Date)
        : ((message.updatedAt.toISOString() as unknown) as Date);

    this.status = message.status;
    this.message = message.message;
    this.from = typeof message.from !== 'string' ? new UserDto(message.from as UserEntity) : message.from; // entity/string
    this.chatRoom = message.chatRoom;
    this.fileList = message.fileList;
    this.to = message.to;
    this.receiver = message.receiver;

    this.files = message.files?.map((f) => new FileDto(f)) || [];
  }
}
