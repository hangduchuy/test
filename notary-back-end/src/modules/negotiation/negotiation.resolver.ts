import AbstractResolverFactory from '@common/abstract.resolver';
import { PageOptionsDto } from '@common/dto/PageOptionsDto';
import AssignmentEntity from '@modules/assignment/assignment.entity';
import AssignmentService from '@modules/assignment/assignment.service';
import AssignmentDto from '@modules/assignment/dto/AssignmentDto';
import { UserEntity } from '@modules/user/user.entity';
import { UserService } from '@modules/user/user.service';
import { BadRequestException } from '@nestjs/common';
import { Args, Mutation, Parent, Query, ResolveField, Resolver } from '@nestjs/graphql';
import { DeepPartial, FindConditions } from 'typeorm';

import NegotiationArgs from './dto/NegotiationArgs';
import NegotiationInput from './dto/NegotiationInput';
import NegotiationSortFields from './dto/NegotiationSortFields';
import { PaginateNegotiation } from './dto/PaginateNegotiaion';
import NegotiationEntity from './negotiation.entity';
import NegotiationService from './negotiation.service';

const abstractResolver = AbstractResolverFactory(NegotiationEntity, NegotiationArgs, NegotiationInput);
@Resolver(() => NegotiationEntity)
export default class NegotiationResolver extends abstractResolver {
  constructor(
    private _negotiationService: NegotiationService,
    private readonly _userService: UserService,
    private readonly _assignmentService: AssignmentService,
  ) {
    super(_negotiationService);
  }

  @ResolveField(() => UserEntity, { nullable: true })
  async user(@Parent() negotiation: NegotiationEntity) {
    return this._userService.findOne({
      id: negotiation.user,
    });
  }

  @ResolveField(() => AssignmentEntity, { nullable: true })
  async assignment(@Parent() negotiation: NegotiationEntity): Promise<AssignmentDto> {
    return this._assignmentService.findOne({
      id: negotiation.assignment,
    });
  }

  @Query(() => PaginateNegotiation, { name: 'findNegotiationsInNotaryAssignment' })
  async findNegotiationsInNotaryAssignment(
    @Args('assignmentId') assignmentId: string,
    @Args('order', { type: () => NegotiationSortFields, nullable: true }) order?: DeepPartial<NegotiationSortFields>,
    @Args({ name: 'pagination', nullable: true }) pageOptionsDto?: PageOptionsDto,
  ): Promise<PaginateNegotiation> {
    pageOptionsDto = pageOptionsDto || new PageOptionsDto();

    const [negotiations, itemCount] = await this._negotiationService.findAndCountNegotiationsInNotaryAssignment({
      assignmentId,
      order,
      pageOptionsDto,
    });

    return new PaginateNegotiation(
      negotiations as any,
      {
        itemCount,
        pageOptions: pageOptionsDto,
      } as any,
    );
  }

  @Mutation(() => NegotiationEntity, { name: 'createNegotiationEntity' })
  async create(@Args('doc', { type: () => NegotiationInput }) doc: DeepPartial<NegotiationInput>) {
    try {
      return await this._negotiationService.create(doc);
    } catch (err) {
      console.log(err);
      throw new BadRequestException(err.message || 'Failed');
    }
  }

  @Mutation(() => NegotiationEntity, { name: 'updateNegotiationEntity' })
  async update(
    @Args('filter', { type: () => NegotiationInput }) filter: FindConditions<NegotiationInput>,
    @Args('doc', { type: () => NegotiationInput }) doc: DeepPartial<NegotiationInput>,
  ) {
    try {
      return await this._negotiationService.update(filter, doc);
    } catch (err) {
      console.log(err);
      throw new BadRequestException(err.message || 'Failed');
    }
  }
}
