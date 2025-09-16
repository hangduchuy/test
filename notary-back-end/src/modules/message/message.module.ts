import AppointmentModule from '@modules/appointment/appointment.module';
import ChatRelationModule from '@modules/chatRelation/chatRelation.module';
import ChatRoomEntity from '@modules/chatRoom/chatRoom.entity';
import FileModule from '@modules/file/file.module';
import NotificationModule from '@modules/notification/notification.module';
import { UserModule } from '@modules/user/user.module';
import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import ChatRelationEntity from '../chatRelation/chatRelation.entity';
import MessageEntity from './message.entity';
import MessageResolver from './message.resolver';
import MessageService from './message.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([MessageEntity, ChatRelationEntity, ChatRoomEntity]),
    forwardRef(() => UserModule),
    forwardRef(() => AppointmentModule),
    forwardRef(() => ChatRelationModule),
    forwardRef(() => FileModule),
    NotificationModule,
  ],
  exports: [MessageService],
  providers: [MessageService, MessageResolver],
})
export default class MessageModule {}
