import AppointmentModule from '@modules/appointment/appointment.module';
import ChatRelationEntity from '@modules/chatRelation/chatRelation.entity';
import ChatRelationModule from '@modules/chatRelation/chatRelation.module';
import MessageModule from '@modules/message/message.module';
import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import AppointmentEntity from '../appointment/appointment.entity';
import ChatRoomEntity from './chatRoom.entity';
import ChatRoomResolver from './chatRoom.resolver';
import ChatRoomService from './chatRoom.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([ChatRoomEntity, AppointmentEntity, ChatRelationEntity]),
    ChatRelationModule,
    forwardRef(() => AppointmentModule),
    MessageModule,
  ],
  exports: [ChatRoomService],
  providers: [ChatRoomService, ChatRoomResolver],
})
export default class ChatRoomModule {}
