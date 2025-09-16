import { AbstractService } from '@common/abstract.service';
import { MessageStatusEnum } from '@common/constants/message.constant';
import { PubSubActions } from '@common/constants/pubsub.constant';
import { getCurrentUser } from '@common/utils/request-context';
import ChatRelationService from '@modules/chatRelation/chatRelation.service';
import ChatRoomEntity from '@modules/chatRoom/chatRoom.entity';
import NotificationService from '@modules/notification/notification.service';
import { PUB_SUB_KEY } from '@modules/redis/redis.constants';
import { UserEntity } from '@modules/user/user.entity';
import { UserService } from '@modules/user/user.service';
import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { RedisPubSub } from 'graphql-redis-subscriptions';
import cloneDeep from 'lodash/cloneDeep';
import { DeepPartial, FindConditions, In, IsNull, Repository, UpdateResult } from 'typeorm';

import ChatRelationEntity from '../chatRelation/chatRelation.entity';
import MessageDto from './dto/MessageDto';
import { UnreadCountDto } from './dto/UnreadCountDto';
import MessageEntity from './message.entity';

@Injectable()
export default class MessageService extends AbstractService<MessageEntity> {
  constructor(
    @InjectRepository(MessageEntity)
    public readonly messageRepository: Repository<MessageEntity>,
    @Inject(forwardRef(() => UserService))
    public readonly userService: UserService,
    @Inject(PUB_SUB_KEY) private _pubsub: RedisPubSub,
    public readonly chatRelationService: ChatRelationService,
    @InjectRepository(ChatRelationEntity)
    public readonly _chatRelationRepository: Repository<ChatRelationEntity>,
    @InjectRepository(ChatRoomEntity)
    private readonly _chatRoomRepository: Repository<ChatRoomEntity>,
    private readonly _notificationService: NotificationService,
  ) {
    super(messageRepository);
  }

  get chatRelationRepository() {
    return this._chatRelationRepository;
  }

  //TODO: This is just temporary solution, refactor database design for chat system to be optimized
  //TODO: Shouldn't use unread as status, should be a field like lastReadAt in relation entity
  async getUnreadMessagesCount(userId: string): Promise<UnreadCountDto[]> {
    const unreadCount = await this._chatRoomRepository
      .createQueryBuilder('chatRoom')
      .setParameters({
        userId,
        unreadStatus: MessageStatusEnum.UNREAD,
      })
      .innerJoin('chatRoom.chatRelations', 'chatRelation', 'chatRelation.user = :userId')
      .innerJoin(
        'chatRoom.messages',
        'message',
        `
      message.status    = :unreadStatus
      AND message.from != :userId
      AND (
        chatRelation.leftTime IS NULL
        OR message.createdAt < chatRelation.leftTime
      )
    `,
      )
      .select('chatRoom.id', 'chatRoomId')
      .addSelect('COUNT(message.id)', 'unreadCount')
      .groupBy('chatRoom.id')
      .getRawMany();

    return unreadCount.map((unread) => ({ chatRoomId: unread.chatRoomId, unreadCount: +unread.unreadCount }));
  }

  subMessages() {
    return this._pubsub.asyncIterator(PubSubActions.MESSAGES);
  }

  prepareNotificationPayload(message: MessageEntity, receiver: string): MessageDto {
    const messageDto = { ...message };
    messageDto.from = {
      email: (message.from as UserEntity).email,
      role: (message.from as UserEntity).role,
      id: (message.from as UserEntity).id,
      avatar: (message.from as UserEntity).avatar,
    };
    messageDto.receiver = receiver;
    messageDto.chatRoom = {
      id: message.chatRoom,
    };
    return messageDto;
  }

  prepareManyNotificationsPayload(messages: MessageEntity[], receiver: string): MessageDto[] {
    return messages.map((m) => this.prepareNotificationPayload(m, receiver));
  }

  async sendNotificationMessage(messages: MessageEntity[], trigger = false): Promise<void> {
    const user = getCurrentUser();
    try {
      messages = cloneDeep(messages);
      const froms = await this.userService.userRepository.find({
        where: { id: In(messages.map((m) => m.from as string)) },
        relations: ['avatar'],
      });
      for (const message of messages) {
        // map data
        message.from = froms.find((f) => f.id === (message.from as string));
      }

      if (trigger) {
        // if trigger to get old messages
        const payload = this.prepareManyNotificationsPayload(messages, user!.id);
        void this._pubsub.publish<MessageDto[]>(PubSubActions.MESSAGES, payload);
      } else {
        const [message] = messages;
        // this is new message
        const relations = await this.chatRelationRepository.find({
          where: { chatRoom: message.chatRoom, leftTime: IsNull() }, // excludes who left this room (Note!: only get relations of first message)
          relations: ['user'],
        });

        // Sent 'SENT_MESSAGE' event first
        const sentPayload = this.prepareManyNotificationsPayload([message], (message.from as UserEntity).id);
        void this._pubsub.publish<MessageDto[]>(PubSubActions.MESSAGES, sentPayload);

        // Sent 'NEW_MESSAGE' event to other
        if (relations.length > 0) {
          relations.forEach((r) => {
            if ((r.user as UserEntity).id !== (message.from as UserEntity).id) {
              const receivedPayload = this.prepareManyNotificationsPayload([message], (r.user as UserEntity).id);
              void this._pubsub.publish<MessageDto[]>(PubSubActions.MESSAGES, receivedPayload);
            }
          });

          const { from: sender } = message as {
            from: UserEntity;
          };
          const notificationData = {
            from: {
              email: sender.email,
              role: sender.role,
              id: sender.id,
              avatar: sender.avatar,
            },
            messageId: message.id,
            chatRoomId: message.chatRoom,
          };

          // Send message push notifications for other members
          const receiverIds = relations.reduce<string[]>((ids, { user: member }) => {
            if ((member as UserEntity).id !== sender.id) {
              ids.push((member as UserEntity).id);
            }
            return ids;
          }, []);
          void this._notificationService.sendPushNotificationsToMany(
            {
              title: "You've got a new message!",
              description: message.message,
              data: notificationData,
            },
            receiverIds,
          );
        }
      }
    } catch (err) {
      console.log(err);
    }
  }

  /**
   * This function used in case want to update many records with same condition (WHERE)
   * @param filter MessageEntity
   * @param updatedDoc MessageEntity
   * @returns UpdateResult
   */
  updateManyEntityOneCondition(
    filter: FindConditions<MessageEntity>,
    updatedDoc: DeepPartial<MessageEntity>,
  ): Promise<UpdateResult> {
    return this.messageRepository.update(filter, updatedDoc as any);
  }
}
