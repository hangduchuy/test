import AbstractResolverFactory from '@common/abstract.resolver';
import { OkResponse } from '@common/dto/OkResponse';
import AppointmentEntity from '@modules/appointment/appointment.entity';
import AppointmentService from '@modules/appointment/appointment.service';
import NegotiationEntity from '@modules/negotiation/negotiation.entity';
import NegotiationService from '@modules/negotiation/negotiation.service';
import PriceEntity from '@modules/price/price.entity';
import TransactionEntity from '@modules/transaction/transaction.entity';
import { UserEntity } from '@modules/user/user.entity';
import { BadRequestException } from '@nestjs/common';
import { Args, Mutation, Parent, Query, ResolveField, Resolver } from '@nestjs/graphql';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, FindConditions, Repository } from 'typeorm';

import AssignmentEntity from './assignment.entity';
import AssignmentService from './assignment.service';
import AssignmentArgs from './dto/AssignmentArgs';
import AssignmentDto from './dto/AssignmentDto';
import AssignmentInput from './dto/AssignmentInput';
import { CreateAssignmentInput } from './dto/create-assignment.input';

@Resolver(() => AssignmentEntity)
export default class AssignmentResolver extends AbstractResolverFactory(
  AssignmentEntity,
  AssignmentArgs,
  AssignmentInput,
) {
  constructor(
    private readonly _assignmentService: AssignmentService,
    @InjectRepository(TransactionEntity)
    _transactionRepository: Repository<TransactionEntity>,
    private readonly _negotiationService: NegotiationService,
    @InjectRepository(UserEntity)
    private readonly _userRepository: Repository<UserEntity>,
    private readonly _appointmentService: AppointmentService,
  ) {
    super(_assignmentService);
  }

  @ResolveField(() => UserEntity, { nullable: true })
  async notary(@Parent() assignment: AssignmentEntity) {
    return this._userRepository.findOne(assignment.notary);
  }

  @ResolveField(() => AppointmentEntity, { nullable: true })
  async appointment(@Parent() assignment: AssignmentEntity) {
    return this._appointmentService.findById(assignment.appointment);
  }

  //   @ResolveField(() => TransactionEntity, { nullable: true })
  //   async transaction(@Parent() assignment: AssignmentEntity) {
  //     return this._transactionRepository
  //       .createQueryBuilder('transaction')
  //       .innerJoin('transaction.appointments', 'appointment')
  //       .innerJoin('appointment.assignments', 'assignment')
  //       .where('assignment.id = :id', { id: assignment.id })
  //       .getOne();
  //   }

  @ResolveField(() => NegotiationEntity, {
    nullable: true,
  })
  async latestNegotiation(@Parent() assignment: AssignmentEntity) {
    return this._negotiationService.findLatestNegotiation(assignment.id);
  }

  // @ResolveField(() => UserEntity, { nullable: true })
  // async notary(@Parent() assignment: AssignmentEntity, @Loaders() loaders: IDataLoaders) {
  //   return loaders.user.resolverNotary.load(assignment.notary);
  // }

  // @ResolveField(() => AppointmentEntity, { nullable: true })
  // async appointment(@Parent() assignment: AssignmentEntity, @Loaders() loaders: IDataLoaders) {
  //   return loaders.appointment.resolverAppointment.load(assignment.appointment);
  // }

  // @ResolveField(() => TransactionEntity, { nullable: true })
  // async transaction(@Parent() assignment: AssignmentEntity, @Loaders() loaders: IDataLoaders) {
  //   return loaders.transaction.resolveFieldTransactionAssignment.load(assignment.id);
  // }
  @ResolveField(() => TransactionEntity, { nullable: true })
  async transaction(@Parent() assignment: AssignmentEntity) {
    return this._transactionRepository
      .createQueryBuilder('transaction')
      .innerJoin('transaction.appointments', 'appointment')
      .innerJoin('appointment.assignments', 'assignment')
      .where('assignment.id = :id', { id: assignment.id })
      .getOne();
  }

  // @ResolveField(() => NegotiationEntity, {
  //   nullable: true,
  // })
  // async latestNegotiation(@Parent() assignment: AssignmentEntity, @Loaders() loaders: IDataLoaders) {
  //   return loaders.negotiation.resolveLatestNegotiation.load(assignment.id);
  // }

  @ResolveField(() => [NegotiationEntity], {
    nullable: true,
    description: 'Obtain all current appointment assignment negotiations',
  })
  async negotiations(@Parent() assignment: AssignmentEntity) {
    const [negotiations] = await this._negotiationService.findAndCountNegotiationsInNotaryAssignment({
      assignmentId: assignment.id,
    });
    return negotiations || [];
  }

  @ResolveField(() => PriceEntity)
  async price(@Parent() assignment: AssignmentEntity) {
    const currentAssignment = await this._assignmentService.findOne({ id: assignment.id }, { relations: ['price'] });
    return currentAssignment.price;
  }

  // @ResolveField(() => PriceEntity)
  // async price(@Parent() assignment: AssignmentEntity, @Loaders() loaders: IDataLoaders): Promise<PriceDto> {
  //   return loaders.assignment.resolvePrice.load(assignment.id);
  // }

  @Mutation(() => AssignmentEntity, { name: 'createAssignmentEntity' })
  async create(
    @Args('doc', { type: () => AssignmentInput }) doc: DeepPartial<AssignmentEntity>,
  ): Promise<AssignmentDto> {
    try {
      await this._assignmentService.checkCreateAssignment(doc);
      return await this._assignmentService.create(doc);
    } catch (err) {
      throw new BadRequestException(err.message || 'Failed');
    }
  }

  @Mutation(() => OkResponse, { name: 'requestNotary' })
  async requestNotary(@Args('input') input: CreateAssignmentInput): Promise<OkResponse> {
    return this._assignmentService.requestNotary(input);
  }

  @Mutation(() => [AssignmentEntity], { name: 'createManyAssignmentEntity', nullable: true })
  createMany(@Args('doc', { type: () => [AssignmentInput] }) _doc: AssignmentEntity[]) {
    // disable
    return null;
  }

  @Mutation(() => AssignmentEntity, { name: 'updateAssignmentEntity' })
  async update(
    @Args('filter', { type: () => AssignmentInput }) filter: FindConditions<AssignmentEntity>,
    @Args('updatedDoc', { type: () => AssignmentInput }) updatedDoc: DeepPartial<AssignmentEntity>,
  ) {
    try {
      await this._assignmentService.checkUpdateAssignment(filter);
      const result = await this._assignmentService.update(filter, updatedDoc);

      // NEEDTOCHECK

      if (!result) {
        throw new Error('Update failed');
      }
      return result;
    } catch (err) {
      throw new BadRequestException(err.message || 'Failed');
    }
  }

  @Mutation(() => [AssignmentEntity], { name: 'updateManyAssignmentEntity' })
  async updateMany(
    @Args('filter', { type: () => [AssignmentInput] }) filters: FindConditions<AssignmentEntity>[],
    @Args('updatedDoc', { type: () => [AssignmentInput] }) updatedDocs: DeepPartial<AssignmentEntity>[],
  ): Promise<AssignmentDto[]> {
    try {
      const results: AssignmentEntity[] = [];
      for (let ind = 0; ind < filters.length; ind++) {
        const filter = filters[ind],
          updatedDoc = updatedDocs[ind];
        await this._assignmentService.checkUpdateAssignment(filter);
        const result = await this._assignmentService.update(filter, updatedDoc);

        if (!result) {
          throw new Error('Update failed');
        }

        results.push(result);
      }
      return results;
    } catch (err) {
      throw new BadRequestException(err.message || 'Failed');
    }
  }

  @Query(() => [AssignmentEntity], { name: 'findRequiredScanDocumentAssignmentEntity' })
  async getRequiredScanDocAssignments() {
    return this._assignmentService.getRequiredScanDocAssignments();
  }
}
