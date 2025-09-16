import { AbstractService } from '@common/abstract.service';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import ChatRelationEntity from './chatRelation.entity';

@Injectable()
export default class ChatRelationService extends AbstractService<ChatRelationEntity> {
  constructor(
    @InjectRepository(ChatRelationEntity)
    public readonly chatRelationRepository: Repository<ChatRelationEntity>,
  ) {
    super(chatRelationRepository);
  }

  /**
   * Clean up relation if there are more than 1 relation per couple(user & chat room)
   * @param userId string
   * @param roomId string
   * @returns ChatRelationEntity
   */
  async cleanUp(userId: string, roomId: string): Promise<ChatRelationEntity> {
    let relation: ChatRelationEntity = null as unknown as ChatRelationEntity;
    const relations = await this.find({ user: userId, chatRoom: roomId });
    if (relations.length > 0) {
      [relation] = relations;
      if (relations.length > 1) {
        await this.delete(relations.slice(1).map((r) => r.id));
      }
    }
    return relation;
  }

  async leaveRoom(userId: string, roomId: string): Promise<ChatRelationEntity> {
    try {
      let relation = await this.cleanUp(userId, roomId);
      if (!relation) {
        throw new Error('Relation not found');
      }
      relation = await this.update({ id: relation.id }, { leftTime: new Date() });
      return relation;
    } catch (err) {
      console.error(err);
      return null as any;
    }
  }

  async joinRoom(userId: string, roomId: string): Promise<ChatRelationEntity> {
    try {
      let relation = await this.cleanUp(userId, roomId);
      relation = !relation
        ? await this.create({ user: userId, chatRoom: roomId }) // create new relation
        : await this.update({ id: relation.id }, { leftTime: null as any }); // re-join room
      return relation;
    } catch (err) {
      console.error(err);
      return null as any;
    }
  }
}
