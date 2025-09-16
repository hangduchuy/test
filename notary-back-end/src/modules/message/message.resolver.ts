import AbstractResolverFactory from '@common/abstract.resolver';
import { OrderConstant } from '@common/constants';
import { MessageStatusEnum } from '@common/constants/message.constant';
import { PubSubActions } from '@common/constants/pubsub.constant';
import { PageOptionsDto } from '@common/dto/PageOptionsDto';
import { getCurrentUser } from '@common/utils/request-context';
import { ISignedUrlFileInput } from '@interfaces/IFile';
import AppointmentService from '@modules/appointment/appointment.service';
import ChatRelationService from '@modules/chatRelation/chatRelation.service';
import ChatRoomEntity from '@modules/chatRoom/chatRoom.entity';
import SignedUrlDto from '@modules/file/dto/SignedUrlFileDto';
import SignedUrlFileInput from '@modules/file/dto/SignedUrlFileInput';
import FileEntity from '@modules/file/file.entity';
import FileService from '@modules/file/file.service';
import { UserEntity } from '@modules/user/user.entity';
import { UserService } from '@modules/user/user.service';
import { InternalServerErrorException } from '@nestjs/common';
import { Args, Mutation, Parent, Query, ResolveField, Resolver, Subscription } from '@nestjs/graphql';
import { InjectRepository } from '@nestjs/typeorm';
import { isNumberString } from 'class-validator';
import moment from 'moment';
import { FindConditions, LessThanOrEqual, Not, Repository } from 'typeorm';

import MessageArgs from './dto/MessageArgs';
import MessageDto from './dto/MessageDto';
import MessageInput from './dto/MessageInput';
import { PaginateMessage } from './dto/PaginateMessage';
import { UnreadCountDto } from './dto/UnreadCountDto';
import MessageEntity from './message.entity';
import MessageService from './message.service';

const abstractResolver = AbstractResolverFactory(MessageEntity, MessageArgs, MessageInput);

@Resolver(() => MessageEntity)
export default class MessageResolver extends abstractResolver {
  constructor(
    private readonly _messageService: MessageService,
    public readonly userService: UserService,
    @InjectRepository(MessageEntity)
    public readonly messageRepository: Repository<MessageEntity>,
    public readonly appointmentService: AppointmentService,
    public readonly chatRelationService: ChatRelationService,
    public readonly fileService: FileService,
  ) {
    super(_messageService);
  }

  @ResolveField(() => UserEntity, { name: 'from' })
  async from(@Parent() message: MessageEntity) {
    return this.userService.findById(message.from as string);
  }

  @ResolveField(() => FileEntity, { name: 'files', nullable: true })
  async files(@Parent() message: MessageEntity) {
    const files = (await this._messageService.findById(message.id, { relations: ['files'] }))?.files;
    return files;
  }

  @ResolveField(() => ChatRoomEntity)
  async chatRoom(@Parent() message: MessageEntity) {
    message = await this._messageService.findById(message.id, { relations: ['chatRoom'] });
    return message.chatRoom as ChatRoomEntity;
  }

  @Query(() => [UnreadCountDto], { name: 'getUnreadMessagesCount' })
  async getUnreadMessagesCount(): Promise<UnreadCountDto[]> {
    const user = getCurrentUser();
    return this._messageService.getUnreadMessagesCount(user.id);
  }

  @Mutation(() => MessageEntity, { name: 'sendMessage' })
  async send(
    @Args('chatRoom') chatRoom: string,
    @Args('message') message: string,
    @Args('fileList', { type: () => [SignedUrlFileInput], nullable: true }) fileList?: ISignedUrlFileInput[],
    @Args('displayId', { nullable: true }) displayId?: string,
  ): Promise<MessageDto> {
    const from = getCurrentUser();
    try {
      if (!from) {
        throw new Error('Can not determine who send this message');
      }

      const filesInput: { files?: { id: string }[] } = {};
      let signedFileUrls = null as unknown as SignedUrlDto[];
      if (fileList && fileList?.length > 0) {
        signedFileUrls = await Promise.all(
          fileList?.map((f) => this.fileService.createSignedUrl({ ...f, userId: from.id })),
        );
        (filesInput as any).files = signedFileUrls.map((f) => ({ id: f.id }));
      }
      let messageEntity = await this._messageService.create({
        chatRoom,
        message,
        from: from.id,
        ...filesInput,
      });
      messageEntity = await this._messageService.findById(messageEntity.id, { relations: ['files'] });

      if (displayId) {
        messageEntity.displayId = displayId;
      }

      void this._messageService.sendNotificationMessage([messageEntity]);
      const messageDto = messageEntity;
      messageDto.fileList = signedFileUrls;
      return messageDto;
    } catch (err) {
      console.error(err);
      throw new InternalServerErrorException(err);
    }
  }

  @Subscription(() => [MessageEntity], {
    name: PubSubActions.MESSAGES,
    resolve: (payload: [MessageEntity]) => payload,
    filter: (payload: [MessageEntity], variables) => payload[0].receiver === variables.id,
  })
  subMessage(@Args('id') _id: string) {
    return this._messageService.subMessages();
  }

  @Query(() => PaginateMessage, { name: 'getMessages' })
  async getMessages(
    @Args({ name: 'chatRoom', nullable: true }) chatRoom: string,
    @Args({ name: 'pagination', nullable: true }) pageOptionsDto?: PageOptionsDto,
    @Args({ name: 'toTime', nullable: true, type: () => String }) toTime?: string | Date,
    @Args({ name: 'trigger', nullable: true }) trigger?: boolean,
  ): Promise<PaginateMessage> {
    try {
      const user = getCurrentUser();
      if (!user) {
        throw new Error('provide token');
      }
      toTime = toTime ? moment(isNumberString(toTime) ? +toTime : toTime).toDate() : undefined;

      const roomRelation = await this.chatRelationService.findOne({ chatRoom, user: user.id });
      const filters: FindConditions<MessageEntity> = { chatRoom };
      if (roomRelation?.chatRoom !== chatRoom || roomRelation?.user !== user.id) {
        // user has never joined this room
        return new PaginateMessage([], {
          itemCount: 0,
          pageOptions: pageOptionsDto as any,
        });
      }
      if (roomRelation?.leftTime || toTime) {
        let timeMark = null as unknown as Date;
        if (roomRelation?.leftTime) {
          timeMark = roomRelation.leftTime;
        }
        if (toTime) {
          if (roomRelation?.leftTime) {
            timeMark =
              moment(roomRelation.leftTime).unix() < moment(toTime).unix() ? roomRelation.leftTime : (toTime as any);
          } else {
            timeMark = toTime as any;
          }
        }
        // user has left this room
        filters.createdAt = LessThanOrEqual(timeMark as any);
      }
      pageOptionsDto = pageOptionsDto || new PageOptionsDto(1, 10);
      const [messages, count] = await this.messageRepository.findAndCount({
        order: {
          createdAt: OrderConstant.DESC,
        },
        where: filters,
        take: pageOptionsDto.take,
        skip: pageOptionsDto.skip,
        relations: ['files'],
      });

      if (trigger) {
        void this._messageService.sendNotificationMessage(messages, true);
      }

      return new PaginateMessage(messages, {
        itemCount: count,
        pageOptions: pageOptionsDto,
      });
    } catch (err) {
      console.error(err);
      throw new InternalServerErrorException(err);
    }
  }

  @Mutation(() => String, { name: 'readMessages' })
  async read(@Args('chatRoom') chatRoom: string): Promise<string> {
    try {
      const user = getCurrentUser();
      if (!user) {
        throw new Error('Can not determine who read the messages');
      }
      await this._messageService.updateManyEntityOneCondition(
        { chatRoom, status: MessageStatusEnum.UNREAD, from: Not(user.id) },
        { status: MessageStatusEnum.READ },
      );
      return 'SUCCESS';
    } catch (err) {
      console.error(err);
      throw new InternalServerErrorException(err);
    }
  }
}
