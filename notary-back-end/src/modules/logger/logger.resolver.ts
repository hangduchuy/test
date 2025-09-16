import AbstractResolverFactory from '@common/abstract.resolver';
import { PageOptionsDto } from '@common/dto/PageOptionsDto';
import TransactionEntity from '@modules/transaction/transaction.entity';
import TransactionService from '@modules/transaction/transaction.service';
import { PaginateUser } from '@modules/user/dto/PaginateUser';
import UserArgs from '@modules/user/dto/UserArgs';
import { UserEntity } from '@modules/user/user.entity';
import { UserService } from '@modules/user/user.service';
import { Args, Parent, Query, ResolveField, Resolver } from '@nestjs/graphql';
import { FindManyOptions } from 'typeorm';

import LoggerArgs from './dto/LoggerArgs';
import LoggerInput from './dto/LoggerInput';
import LoggerEntity from './logger.entity';
import LoggerService from './logger.service';

@Resolver(() => LoggerEntity)
export default class LoggerResolver extends AbstractResolverFactory(LoggerEntity, LoggerArgs, LoggerInput) {
  constructor(
    private readonly _loggerService: LoggerService,
    public readonly transactionService: TransactionService,
    public readonly userService: UserService,
  ) {
    super(_loggerService);
  }

  @ResolveField(() => TransactionEntity, { nullable: true })
  async transaction(@Parent() log: LoggerEntity) {
    return log.transaction ? this.transactionService.findById(log.transaction as string) : null;
  }

  @ResolveField(() => UserEntity, { nullable: true })
  async user(@Parent() log: LoggerEntity) {
    return log.user ? this.userService.findById(log.user as string) : null;
  }

  @Query(() => PaginateUser, { name: 'findActivityUserEntity' })
  async getActivityUserEntity(
    @Args({ type: () => UserArgs }) filter: FindManyOptions<UserEntity>,
    @Args({ name: 'pagination', nullable: true }) pageOptionsDto?: PageOptionsDto,
    @Args({ name: 'query', nullable: true }) query?: string,
    @Args({ nullable: false, name: 'transactionId' }) transactionId?: string,
  ): Promise<PaginateUser> {
    pageOptionsDto = pageOptionsDto || new PageOptionsDto();

    const [users, count] = await this.userService.userRepository
      .createQueryBuilder('user')
      .innerJoin('user.logs', 'log')
      .where('log.transaction = :transactionId', { transactionId })
      .getManyAndCount();

    return new PaginateUser(users, {
      itemCount: count,
      pageOptions: pageOptionsDto,
    });
  }
}
