import AbstractResolverFactory from '@common/abstract.resolver';
import { RoleType } from '@common/constants/user.constant';
import { getCurrentUser } from '@common/utils/request-context';
import AppointmentService from '@modules/appointment/appointment.service';
import TransactionEntity from '@modules/transaction/transaction.entity';
import { UserEntity } from '@modules/user/user.entity';
import { UserService } from '@modules/user/user.service';
import { BadRequestException } from '@nestjs/common';
import { Args, Mutation, Parent, ResolveField, Resolver } from '@nestjs/graphql';

import ChatRelationEntity from './chatRelation.entity';
import ChatRelationService from './chatRelation.service';
import ChatRelationArgs from './dto/ChatRelationArgs';
import ChatRelationDto from './dto/ChatRelationDto';
import ChatRelationInput from './dto/ChatRelationInput';

@Resolver(() => ChatRelationEntity)
export default class ChatRelationResolver extends AbstractResolverFactory(
  ChatRelationEntity,
  ChatRelationArgs,
  ChatRelationInput,
) {
  constructor(
    private readonly _chatRelationService: ChatRelationService,
    public readonly userService: UserService,
    public readonly appointmentService: AppointmentService,
  ) {
    super(_chatRelationService);
  }

  @Mutation(() => ChatRelationEntity, { name: 'joinChatRoom' })
  async joinRoom(@Args('roomId', { type: () => String, nullable: false }) roomId: string): Promise<ChatRelationDto> {
    const user = getCurrentUser();
    if (user?.role === RoleType.CLIENT || user?.role === RoleType.NOTARY) {
      const appointment = await this.appointmentService.appointmentRepository.findOne(
        { chatRoom: roomId },
        { relations: ['transaction'] },
      );
      if (user?.role === RoleType.NOTARY) {
        if (appointment?.notary !== user.id) {
          throw new BadRequestException('Permission denied');
        }
      } else {
        const transaction = appointment?.transaction as unknown as TransactionEntity;
        const createdBy = await this.userService.findOne(transaction.createdBy as any);
        if (createdBy.company !== user.companyId) {
          throw new BadRequestException('Permission denied');
        }
      }
    } else if (user?.role !== RoleType.ADMIN) {
      throw new BadRequestException('Permission denied');
    }
    return this._chatRelationService.joinRoom(user.id, roomId);
  }

  @Mutation(() => ChatRelationEntity, { name: 'leaveChatRoom' })
  async leftRoom(@Args('roomId', { type: () => String, nullable: false }) roomId: string) {
    const user = getCurrentUser();
    return this._chatRelationService.leaveRoom(user?.id as any, roomId);
  }

  @ResolveField(() => UserEntity, { nullable: true })
  async user(@Parent() chatRelation: ChatRelationEntity) {
    return this.userService.findById(chatRelation.user as string);
  }
}
