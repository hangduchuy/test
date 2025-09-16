import AppointmentModule from '@modules/appointment/appointment.module';
import MessageModule from '@modules/message/message.module';
import { UserModule } from '@modules/user/user.module';
import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import ChatRelationEntity from './chatRelation.entity';
import ChatRelationResolver from './chatRelation.resolver';
import ChatRelationService from './chatRelation.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([ChatRelationEntity]),
    UserModule,
    forwardRef(() => MessageModule),
    forwardRef(() => AppointmentModule),
  ],
  exports: [ChatRelationService],
  providers: [ChatRelationService, ChatRelationResolver],
})
export default class ChatRelationModule {}
