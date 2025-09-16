import AbstractResolverFactory from '@common/abstract.resolver';
import { getCurrentUser } from '@common/utils/request-context';
import LocationEntity from '@modules/location/location.entity';
import LocationService from '@modules/location/location.service';
import { UserEntity } from '@modules/user/user.entity';
import { UserService } from '@modules/user/user.service';
import { BadRequestException } from '@nestjs/common';
import { Args, Mutation, Parent, ResolveField, Resolver } from '@nestjs/graphql';
import { DeepPartial, FindConditions } from 'typeorm';

import UsersLocationsArgs from './dto/UsersLocationsArgs';
import UsersLocationsInput from './dto/UsersLocationsInput';
import UsersLocationsEntity from './usersLocations.entity';
import UsersLocationsService from './usersLocations.service';

@Resolver(() => UsersLocationsEntity)
export default class UsersLocationsResolver extends AbstractResolverFactory(
  UsersLocationsEntity,
  UsersLocationsArgs,
  UsersLocationsInput,
) {
  constructor(
    public readonly usersLocationsService: UsersLocationsService,
    public readonly locationService: LocationService,
    public readonly userService: UserService,
  ) {
    super(usersLocationsService);
  }

  @ResolveField(() => UserEntity, { nullable: true })
  async user(@Parent() usersLocations: UsersLocationsEntity) {
    return this.userService.findById(usersLocations.user as string);
  }

  @ResolveField(() => LocationEntity)
  async location(@Parent() usersLocations: UsersLocationsEntity) {
    return this.locationService.findById(usersLocations.location as string);
  }

  @Mutation(() => UsersLocationsEntity, { name: 'createOrUpdateUsersLocationsEntity' })
  async createOrUpdate(
    @Args('filter', { type: () => UsersLocationsInput }) filter: FindConditions<UsersLocationsEntity>,
    @Args('updatedDoc', { type: () => UsersLocationsInput }) updatedDoc: DeepPartial<UsersLocationsEntity>,
  ) {
    const admin = getCurrentUser();
    try {
      await this.usersLocationsService.checkCreateOrUpdate(filter, updatedDoc, admin!);
      return await this.usersLocationsService.createOrUpdate(filter, updatedDoc);
    } catch (err) {
      throw new BadRequestException(err.message || 'Failed');
    }
  }

  @Mutation(() => [UsersLocationsEntity], { name: 'createOrUpdateManyUsersLocationsEntity' })
  async createOrUpdateMany(
    @Args('filters', { type: () => [UsersLocationsInput] }) filters: FindConditions<UsersLocationsEntity>[],
    @Args('updatedDocs', { type: () => [UsersLocationsInput] }) updatedDocs: DeepPartial<UsersLocationsEntity>[],
  ) {
    try {
      const admin = getCurrentUser();
      await this.usersLocationsService.checkManyCreateOrUpdate(filters, updatedDocs, admin!);
      const results = await this.usersLocationsService.createOrUpdateMany(filters, updatedDocs);
      return results;
    } catch (err) {
      throw new BadRequestException(err.message || 'Failed');
    }
  }
}
