import { AbstractService } from '@common/abstract.service';
import {
  getConversationsBaseQuery,
  getConversationsSubQuery,
  IGetConversationsQueryParams,
} from '@common/constants/message.constant';
import { PageOptionsDto } from '@common/dto/PageOptionsDto';
import { getCurrentUser } from '@common/utils/request-context';
import { generateSQL } from '@common/utils/string.utils';
import AppointmentService from '@modules/appointment/appointment.service';
import ChatRelationEntity from '@modules/chatRelation/chatRelation.entity';
import ChatRelationService from '@modules/chatRelation/chatRelation.service';
import { ElasticsearchService } from '@modules/elasticsearch/elasticsearch.service';
import MessageService from '@modules/message/message.service';
import { UserEntity } from '@modules/user/user.entity';
import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { plainToInstance } from 'class-transformer';
import { Repository } from 'typeorm';

import AppointmentEntity from '../appointment/appointment.entity';
import ChatRoomEntity from './chatRoom.entity';

@Injectable()
export default class ChatRoomService extends AbstractService<ChatRoomEntity> {
  constructor(
    @InjectRepository(ChatRoomEntity)
    private readonly _chatRoomRepository: Repository<ChatRoomEntity>,
    public readonly chatRelationService: ChatRelationService,
    @Inject(forwardRef(() => AppointmentService))
    public readonly appointmentService: AppointmentService,
    public readonly messageService: MessageService,
    public readonly elsService: ElasticsearchService,
    @InjectRepository(AppointmentEntity)
    private readonly _appointmentRepository: Repository<AppointmentEntity>,
    @InjectRepository(ChatRelationEntity)
    private readonly _chatRelationRepository: Repository<ChatRelationEntity>,
  ) {
    super(_chatRoomRepository);
  }

  get chatRelationRepository() {
    return this._chatRelationRepository;
  }

  get appointmentRepository() {
    return this._appointmentRepository;
  }

  async findAndCountChatRoomConversations(
    pageOptionsDto?: PageOptionsDto,
    query?: string,
    transaction?: string,
  ): Promise<[ChatRoomEntity[], number]> {
    const user = getCurrentUser();
    const chatRelationQuery = this.chatRelationRepository
      .createQueryBuilder('chatRelation')
      .innerJoin('chatRelation.chatRoom', 'chatRoom')
      .innerJoinAndSelect('chatRoom.appointment', 'appointment')
      .where('chatRelation.user = :userId', { userId: user?.id });
    if (query && query?.length > 0) {
      // ============== Search full text ============
      const combineFilterIds = await this.elsService.combineFilterIds([UserEntity], {}, query);
      const queryIds = combineFilterIds[UserEntity.elsIndex];
      if (queryIds.length === 0) {
        // match nothing
        return [[], 0];
      }
      chatRelationQuery.innerJoin('chatRelation.user', 'user', 'user.id In(:...queryIds)', { queryIds });
    }
    if (transaction) {
      chatRelationQuery.andWhere('appointment.transaction = :transactionId', { transactionId: transaction });
    }

    const chatRelations = await chatRelationQuery.getRawMany<{ chatRelation_chat_room_id: string }>();

    let chatRoomIds = chatRelations.map((cr) => cr.chatRelation_chat_room_id);

    if (transaction) {
      const appointments = await this.appointmentRepository.find({
        where: { transaction },
        relations: ['chatRoom'],
      });
      chatRoomIds = appointments.map((app) => (app.chatRoom as ChatRoomEntity).id);
    }

    if (chatRoomIds.length > 0) {
      const selectParams: IGetConversationsQueryParams = {
        excludedUnreadUser: getConversationsSubQuery.excludedUnreadUser(user?.id as any),
        chatRoomIdsFilter: getConversationsSubQuery.chatRoomIdsFilter(chatRoomIds),
        defaultOrder: getConversationsSubQuery.defaultOrder,
        take: getConversationsSubQuery.take(pageOptionsDto?.take as any),
        skip: getConversationsSubQuery.skip(pageOptionsDto?.skip as any),
        select: getConversationsSubQuery.select,
      };
      const countParams: IGetConversationsQueryParams = {
        excludedUnreadUser: getConversationsSubQuery.excludedUnreadUser(user?.id as any),
        chatRoomIdsFilter: getConversationsSubQuery.chatRoomIdsFilter(chatRoomIds),
        count: getConversationsSubQuery.count,
      };

      const rawResults: any[] =
        (await this._chatRoomRepository.query(generateSQL(getConversationsBaseQuery, selectParams))) || [];
      const count: number =
        (await this._chatRoomRepository.query(generateSQL(getConversationsBaseQuery, countParams)))?.[0].cnt || 0;

      const entities = rawResults.map((r: any): ChatRoomEntity => plainToInstance(ChatRoomEntity, r));

      return [entities, count];
    }
    return [[], 0];
  }
}
