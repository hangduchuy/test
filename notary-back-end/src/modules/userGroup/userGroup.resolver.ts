import AbstractResolverFactory from '@common/abstract.resolver';
import { UserEntity } from '@modules/user/user.entity';
import UserToGroupService from '@modules/userToGroup/userToGroup.service';
import { InternalServerErrorException } from '@nestjs/common';
import { Args, Mutation, Parent, ResolveField, Resolver } from '@nestjs/graphql';

import UserGroupArgs from './dto/UserGroupArgs';
import UserGroupInput from './dto/UserGroupInput';
import UserGroupEntity from './userGroup.entity';
import UserGroupService from './userGroup.service';

@Resolver(() => UserGroupEntity)
export default class UserGroupResolver extends AbstractResolverFactory(UserGroupEntity, UserGroupArgs, UserGroupInput) {
  constructor(
    private readonly _userGroupService: UserGroupService,
    private readonly _userToGroupService: UserToGroupService,
  ) {
    super(_userGroupService);
  }

  @ResolveField(() => [UserEntity])
  async users(@Parent() group: UserGroupEntity) {
    return this._userToGroupService.getUsersOfGroup(group);
  }

  @Mutation(() => Boolean)
  async userJoinGroup(
    @Args('user', { type: () => String }) user: string,
    @Args('group', { type: () => String }) group: string,
  ): Promise<boolean> {
    try {
      await this._userToGroupService.insert({ user, group });
      return true;
    } catch (err) {
      throw new InternalServerErrorException(err);
    }
  }

  @Mutation(() => Boolean)
  async userLeaveGroup(
    @Args('user', { type: () => String }) user: string,
    @Args('group', { type: () => String }) group: string,
  ): Promise<boolean> {
    try {
      await this._userToGroupService.delete({ user, group });
      return true;
    } catch (err) {
      throw new InternalServerErrorException(err);
    }
  }
}
