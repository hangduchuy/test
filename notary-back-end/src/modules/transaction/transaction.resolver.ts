import AbstractResolverFactory from '@common/abstract.resolver';
import { UserConstant } from '@common/constants';
import { TransactionStatusEnum } from '@common/constants/transaction.constant';
import { RoleType } from '@common/constants/user.constant';
import { PageOptionsDto } from '@common/dto/PageOptionsDto';
import { IDataLoaders } from '@common/types';
import { getCurrentUser } from '@common/utils/request-context';
import { Loaders } from '@decorators/loader.decorator';
import { Roles } from '@decorators/roles.decorator';
import GqlAuthGuard from '@guards/auth.guard';
import { RolesGuard } from '@guards/roles.guard';
import AppointmentEntity from '@modules/appointment/appointment.entity';
import DocumentEntity from '@modules/document/document.entity';
import LocationEntity from '@modules/location/location.entity';
import PaymentEntity from '@modules/payment/payment.entity';
import PriceEntity from '@modules/price/price.entity';
import TransactionTypeEntity from '@modules/transactionType/transactionType.entity';
import { UserEntity } from '@modules/user/user.entity';
import { UserService } from '@modules/user/user.service';
import { BadRequestException, InternalServerErrorException, UseGuards } from '@nestjs/common';
import { Args, Mutation, Parent, Query, ResolveField, Resolver } from '@nestjs/graphql';
import { DeepPartial, FindConditions, In } from 'typeorm';

import { PaginateTransaction } from './dto/PaginateTransaction';
import TransactionArgs from './dto/TransactionArgs';
import TransactionInput from './dto/TransactionInput';
import TransactionEntity from './transaction.entity';
import TransactionService from './transaction.service';

@UseGuards(GqlAuthGuard)
@Resolver(() => TransactionEntity)
export default class TransactionResolver extends AbstractResolverFactory(
  TransactionEntity,
  TransactionArgs,
  TransactionInput,
) {
  constructor(
    private readonly _transactionService: TransactionService,
    private readonly _userService: UserService,
  ) {
    super(_transactionService);
  }

  @UseGuards(RolesGuard)
  @Roles(UserConstant.RoleType.ADMIN, UserConstant.RoleType.CLIENT)
  @Query(() => PaginateTransaction, { name: 'getTransactions' })
  getTransactions(
    @Args({ type: () => TransactionArgs }) args: TransactionArgs,
    @Args({ name: 'pagination', nullable: true }) pageOptions: PageOptionsDto,
  ): Promise<PaginateTransaction> {
    return this._transactionService.getTransactions({
      args,
      pageOptions,
    });
  }

  @UseGuards(RolesGuard)
  @Roles(UserConstant.RoleType.ADMIN, UserConstant.RoleType.CLIENT)
  @Query(() => TransactionEntity, { name: 'getOneTransaction' })
  getOneTransaction(@Args('id') id: string) {
    return this._transactionService.getOneTransaction(id);
  }

  @Mutation(() => TransactionEntity, { name: 'createTransactionEntity' })
  async create(@Args('doc', { type: () => TransactionInput }) doc: DeepPartial<TransactionInput>) {
    const user = getCurrentUser();

    try {
      const assigners = doc.assigners || [{ id: user.id }];
      await this._transactionService.checkCreateTransactionPermission({ ...doc, assigners }, user, {
        transactionType: true,
      });
      const { signatoryIds, ...inputTransaction } = doc;
      let signatories: any[] = [];
      if (signatoryIds) {
        signatories = await this._userService.find({ id: In(signatoryIds) } as any);
      }
      const transaction = await this._transactionService.create({
        ...inputTransaction,
        signatories,
        assigners: assigners as unknown as DeepPartial<UserEntity>[],
        createdBy: user.id,
      });
      delete ((transaction as any) || {}).assigners;
      return transaction;
    } catch (err) {
      throw new BadRequestException(err.message || 'Failed');
    }
  }

  @Mutation(() => TransactionEntity, { name: 'updateTransactionEntity' })
  async update(
    @Args('filter', { type: () => TransactionInput }) filter: FindConditions<TransactionEntity>,
    @Args('updatedDoc', { type: () => TransactionInput }) updatedDoc: DeepPartial<TransactionEntity>,
  ) {
    const user = getCurrentUser();
    try {
      if (user?.role !== RoleType.CLIENT) {
        throw new BadRequestException('Only client can update transaction');
      }
      if (updatedDoc.status === TransactionStatusEnum.CANCELLED) {
        await this._transactionService.checkCancelTransaction(filter, user);
      }
      if (updatedDoc.assigners) {
        await this._transactionService.checkAssignTransactionPermission(filter, updatedDoc.assigners as any);
      }

      const result = await this._transactionService.update(filter, updatedDoc);

      if (result) {
        return result;
      }

      throw new InternalServerErrorException('Failed');
    } catch (err) {
      throw new BadRequestException(err.message || 'Failed');
    }
  }

  @ResolveField(() => [UserEntity])
  async assigners(@Parent() transaction: TransactionEntity, @Loaders() loaders: IDataLoaders) {
    return loaders.user.getAssignersByTransactionIds.load(transaction.id);
  }

  // assign signatories of 1 transaction will those who belong to all
  // appointments of this transaction
  @ResolveField(() => [UserEntity])
  async assignedAppointmentSignatories(@Parent() transaction: TransactionEntity, @Loaders() loaders: IDataLoaders) {
    return loaders.user.getAppointmentSignatoriesByTransactionIds.load(transaction.id);
  }

  @ResolveField(() => UserEntity)
  async createdBy(@Parent() transaction: TransactionEntity, @Loaders() loaders: IDataLoaders) {
    return loaders.user.getByIds.load(transaction.createdBy as string);
  }

  @ResolveField(() => LocationEntity, { nullable: true })
  async location(@Parent() transaction: TransactionEntity, @Loaders() loaders: IDataLoaders) {
    return loaders.location.getByIds.load(transaction.location as string);
  }

  @ResolveField(() => [AppointmentEntity], { nullable: true })
  async appointments(@Parent() transaction: TransactionEntity, @Loaders() loaders: IDataLoaders) {
    return loaders.appointment.getByTransactionIds.load(transaction.id);
  }

  @ResolveField(() => TransactionTypeEntity)
  async transactionType(@Parent() transaction: TransactionEntity, @Loaders() loaders: IDataLoaders) {
    return loaders.transactionType.getByTransactionIds.load(transaction.id);
  }

  @ResolveField(() => Number)
  async clientFee(@Parent() transaction: TransactionEntity, @Loaders() loaders: IDataLoaders): Promise<number> {
    return loaders.price.calculateClientFee.load(transaction.id);
  }

  @ResolveField(() => Number)
  async notaryGet(@Parent() transaction: TransactionEntity, @Loaders() loaders: IDataLoaders): Promise<number> {
    return loaders.price.calculateNotaryGetFee.load(transaction.id);
  }

  @ResolveField(() => Number)
  appointmentCount(@Parent() transaction: TransactionEntity, @Loaders() loaders: IDataLoaders) {
    return loaders.appointment.countByTransactionIds.load(transaction.id);
  }

  @ResolveField(() => [PaymentEntity])
  async payments(@Parent() transaction: TransactionEntity, @Loaders() loaders: IDataLoaders) {
    return loaders.invoice.getPaymentsByTransactionIds.load(transaction.id);
  }

  @ResolveField(() => [DocumentEntity])
  async documents(@Parent() transaction: TransactionEntity, @Loaders() loaders: IDataLoaders) {
    return loaders.document.getByTransactionIds.load(transaction.id);
  }

  @ResolveField(() => PriceEntity)
  async price(@Parent() transaction: TransactionEntity, @Loaders() loaders: IDataLoaders) {
    return loaders.price.getByTransactionIds.load(transaction.id);
  }

  @ResolveField(() => [UserEntity])
  async signatories(@Parent() transaction: TransactionEntity, @Loaders() loaders: IDataLoaders) {
    return loaders.user.getSignatoriesByTransactionIds.load(transaction.id);
  }

  @Mutation(() => TransactionEntity, { name: 'assignTransaction' })
  async assignTransaction(@Args('assigner') assigner: string, @Args('transaction') transaction: string) {
    try {
      this._transactionService.checkManageTransactionPermission();
      await this._transactionService.checkAssignTransactionPermission({ id: transaction }, [{ id: assigner }]);
      return await this._transactionService.assignTransaction(transaction, assigner);
    } catch (err) {
      throw new BadRequestException(err.message || 'Failed');
    }
  }

  @Mutation(() => TransactionEntity, { name: 'removeAssignTransaction' })
  async removeAssignTransaction(@Args('assigner') assigner: string, @Args('transaction') transaction: string) {
    try {
      this._transactionService.checkManageTransactionPermission();
      return await this._transactionService.removeAssignTransaction(transaction, assigner);
    } catch (err) {
      throw new BadRequestException(err.message || 'Failed');
    }
  }

  @Mutation(() => TransactionEntity, { name: 'assignSignatoriesToTransaction' })
  async assignSignatoriesToTransaction(
    @Args('transaction') transaction: string,
    @Args('signatoryIds', { type: () => [String] }) signatoryIds: string[],
  ) {
    try {
      this._transactionService.checkManageTransactionPermission();
      const signatories = await this._transactionService.checkValidSignatories(signatoryIds);
      const assignedTransaction = await this._transactionService.assignSignatories(signatories, transaction);
      return assignedTransaction;
    } catch (error) {
      throw new BadRequestException(error.message || 'Failed');
    }
  }

  @Mutation(() => TransactionEntity, { name: 'disassociateSignatoriesFromTransaction' })
  async disassociateSignatoriesFromTransaction(
    @Args('transaction') transaction: string,
    @Args('signatoryIds', { type: () => [String] }) signatoryIds: string[],
  ) {
    try {
      this._transactionService.checkManageTransactionPermission();
      const signatories = await this._transactionService.checkValidSignatories(signatoryIds);
      const assignedTransaction = await this._transactionService.assignSignatories(signatories, transaction);
      return assignedTransaction;
    } catch (error) {
      throw new BadRequestException(error.message || 'Failed');
    }
  }
}
