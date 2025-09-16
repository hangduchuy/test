import { InternalServerErrorException, UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import omit from 'lodash/omit';
import { DeepPartial, FindConditions, FindManyOptions } from 'typeorm';

import GqlAuthGuard from '../guards/auth.guard';
import { AbstractEntity } from './abstract.entity';
import { AbstractService } from './abstract.service';
import AbstractArgs from './dto/AbstractArgs';
import { AbstractDto } from './dto/AbstractDto';
import AbstractInput from './dto/AbstractInput';
import { PageOptionsDto } from './dto/PageOptionsDto';
import { PartialSortFields } from './types';
import { FindAndCountResponse, ManageResponse, Paginated } from './utils';

const UpdateResult = ManageResponse();

export default function AbstractResolverFactory<
  E extends AbstractEntity,
  A extends AbstractArgs,
  I extends AbstractInput,
>(entity: new () => E, argsType: new (args: AbstractArgs) => A, inputType: new (input: AbstractInput) => I): any {
  const FindAndCountResult = FindAndCountResponse(entity);
  const PaginationPage = Paginated(entity);

  @Resolver({ isAbstract: true })
  @UseGuards(GqlAuthGuard)
  abstract class AbstractResolver {
    static PaginationPage = PaginationPage;

    constructor(private _service: AbstractService<E>) {}

    // @Query(() => [entity], { name: `find${entity.name}` })
    // async find(@Args({ type: () => argsType }) filter: FindConditions<E>): Promise<AbstractDto[]> {
    //   return this._service.find({ where: filter });
    // }

    @Query(() => PaginationPage, { name: `find${entity.name}` })
    async findWithPagination(
      @Args({ type: () => argsType }) filter: FindManyOptions<E>,
      @Args({ name: 'pagination', nullable: true }) pageOptionsDto?: PageOptionsDto,
      @Args({ name: 'query', nullable: true }) query?: string,
    ) {
      pageOptionsDto = pageOptionsDto || new PageOptionsDto();
      const [data, count] = await this._service.findWithPagination(
        omit(filter, ['pagination', 'query']),
        pageOptionsDto,
        query,
      );

      return new PaginationPage(data, {
        itemCount: count,
        pageOptions: pageOptionsDto,
      });
    }

    @Query(() => entity, { name: `findOne${entity.name}` })
    async findOne(
      @Args({ type: () => argsType })
      filter: FindConditions<E> & { order: PartialSortFields<E> },
    ) {
      const { order, ...restFilter } = filter;

      return this._service.findOne(restFilter as unknown as FindConditions<E>, { order });
    }

    @Query(() => entity, { name: `findById${entity.name}` })
    async findById(@Args('id') id: string) {
      return this._service.findById(id);
    }

    @Query(() => FindAndCountResult, { name: `findAndCount${entity.name}` })
    async findAndCount(
      @Args({ type: () => argsType }) filter: FindManyOptions<E>,
      @Args({ name: 'query', nullable: true }) query?: string,
    ) {
      const [result, count] = await this._service.findAndCount(omit(filter, ['query']), query);

      return { count, data: result };
    }

    @Mutation(() => entity, { name: `create${entity.name}` })
    async create(@Args('doc', { type: () => inputType }) doc: DeepPartial<E>) {
      return this._service.create(doc);
    }

    @Mutation(() => [entity], { name: `createMany${entity.name}` })
    async createMany(@Args('doc', { type: () => [inputType] }) doc: DeepPartial<E>[]): Promise<AbstractDto[]> {
      return this._service.createMany(doc);
    }

    @Mutation(() => entity, { name: `update${entity.name}` })
    async update(
      @Args('filter', { type: () => inputType }) filter: FindConditions<E>,
      @Args('updatedDoc', { type: () => inputType }) updatedDoc: DeepPartial<E>,
    ) {
      const result = await this._service.update(filter, updatedDoc);

      if (result) {
        return result;
      }

      throw new InternalServerErrorException('Failed');
    }

    @Mutation(() => [entity], { name: `updateMany${entity.name}` })
    async updateMany(
      @Args('filter', { type: () => [inputType] }) filters: FindConditions<E>[],
      @Args('updatedDoc', { type: () => [inputType] }) updatedDocs: DeepPartial<E>[],
    ): Promise<AbstractDto[]> {
      const result = await this._service.updateMany(filters, updatedDocs);

      if (result.length) {
        return result;
      }

      throw new InternalServerErrorException('Failed');
    }

    @Mutation(() => UpdateResult, { name: `delete${entity.name}` })
    async delete(
      // @Args('filters', { type: () => inputType }) filters: FindConditions<E>,
      @Args('id', { type: () => String }) id: string,
    ) {
      const result = await this._service.delete(id);

      return { affected: result.affected, message: 'success' };
    }

    @Mutation(() => UpdateResult, { name: `deleteMany${entity.name}` })
    async deleteMany(@Args('ids', { type: () => [String] }) ids: string[]) {
      const result = await this._service.delete(ids);

      return { affected: result.affected, message: 'success' };
    }

    @Mutation(() => UpdateResult, { name: `restore${entity.name}` })
    async restore(@Args('id', { type: () => String }) ids: string) {
      const result = await this._service.restore(ids);

      return { affected: result.affected, message: 'success' };
    }
  }

  return AbstractResolver;
}
