import AbstractResolverFactory from '@common/abstract.resolver';
import { OrderConstant } from '@common/constants';
import { MessageStatusEnum } from '@common/constants/message.constant';
import { PageOptionsDto } from '@common/dto/PageOptionsDto';
import { getCurrentUser } from '@common/utils/request-context';
import AppointmentEntity from '@modules/appointment/appointment.entity';
import AppointmentService from '@modules/appointment/appointment.service';
import ChatRelationEntity from '@modules/chatRelation/chatRelation.entity';
import ChatRelationService from '@modules/chatRelation/chatRelation.service';
import MessageEntity from '@modules/message/message.entity';
import MessageService from '@modules/message/message.service';
import { Args, Parent, Query, ResolveField, Resolver } from '@nestjs/graphql';
import { LessThanOrEqual, Not } from 'typeorm';

import ChatRoomEntity from './chatRoom.entity';
import ChatRoomService from './chatRoom.service';
import ChatRoomArgs from './dto/ChatRoomArgs';
import ChatRoomInput from './dto/ChatRoomInput';
import { ChatRoomPagination } from './dto/ChatRoomPagination';

const abstractResolver = AbstractResolverFactory(ChatRoomEntity, ChatRoomArgs, ChatRoomInput);

@Resolver(() => ChatRoomEntity)
export default class ChatRoomResolver extends abstractResolver {
  constructor(
    private readonly _chatRoomService: ChatRoomService,
    public readonly chatRelationService: ChatRelationService,
  ) {
    super(_chatRoomService);
  }

  get appointmentService(): AppointmentService {
    return this._chatRoomService.appointmentService;
  }

  get messageService(): MessageService {
    return this._chatRoomService.messageService;
  }

  get messageRepository() {
    return this._chatRoomService.messageService.messageRepository;
  }

  @Query(() => ChatRoomPagination, { name: 'getChatRoomConversations' })
  async getChatRoomConversations(
    @Args({ name: 'pagination', nullable: true }) pageOptionsDto?: PageOptionsDto,
    @Args({ name: 'query', nullable: true }) query?: string,
    @Args({ nullable: true, name: 'transaction' }) transaction?: string,
  ): Promise<ChatRoomPagination> {
    pageOptionsDto = pageOptionsDto || new PageOptionsDto();

    const [chatRoomConversations, itemCount] = await this._chatRoomService.findAndCountChatRoomConversations(
      pageOptionsDto,
      query,
      transaction,
    );
    return new ChatRoomPagination(chatRoomConversations, {
      itemCount,
      pageOptions: pageOptionsDto,
    });
  }

  @ResolveField(() => AppointmentEntity, { nullable: true })
  async appointment(@Parent() chatRoom: ChatRoomEntity) {
    const appointment = await this.appointmentService.findOne({ chatRoom: chatRoom.id });
    return appointment;
  }

  @ResolveField(() => MessageEntity, { nullable: true })
  async lastMessage(@Parent() chatRoom: ChatRoomEntity) {
    const user = getCurrentUser();
    // chatRoom.lastMessage will be get from getConversations query
    if (chatRoom.lastMessage) {
      return this.messageService.findById(chatRoom.lastMessage as string);
    }
    const chatRelation = await this.chatRelationService.findOne({ user: user?.id, chatRoom: chatRoom.id });
    if (chatRelation) {
      return this.messageRepository.findOne({
        where: {
          ...(chatRelation.leftTime ? { createdAt: LessThanOrEqual(chatRelation.leftTime) } : {}),
          chatRoom: chatRelation.chatRoom,
        },
        order: { createdAt: OrderConstant.DESC },
      });
    }
    return null;
  }

  @ResolveField(() => [ChatRelationEntity], { nullable: true })
  async chatRelations(@Parent() chatRoom: ChatRoomEntity) {
    return this.chatRelationService.find({ chatRoom: chatRoom.id });
  }

  @ResolveField(() => Number, { nullable: true })
  async unreadMessagesCount(@Parent() chatRoom: ChatRoomEntity): Promise<number> {
    const user = getCurrentUser();
    const relation = await this.chatRelationService.findOne({ chatRoom: chatRoom.id, user: user?.id });
    if (!relation) {
      return 0;
    }
    const messages = await this.messageService.find({
      chatRoom: chatRoom.id,
      status: MessageStatusEnum.UNREAD,
      ...(relation.leftTime ? { createdAt: LessThanOrEqual(relation.leftTime) } : {}),
      from: Not(user?.id),
    });
    return messages.length;
  }
}
