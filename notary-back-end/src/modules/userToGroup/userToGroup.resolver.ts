import AbstractResolverFactory from '@common/abstract.resolver';
import { Resolver } from '@nestjs/graphql';

import UserToGroupArgs from './dto/UserToGroupArgs';
import UserToGroupInput from './dto/UserToGroupInput';
import UserToGroupEntity from './userToGroup.entity';
import UserToGroupService from './userToGroup.service';

@Resolver(() => UserToGroupEntity)
export default class UserToGroupResolver extends AbstractResolverFactory(
  UserToGroupEntity,
  UserToGroupArgs,
  UserToGroupInput,
) {
  constructor(private readonly _userToGroupService: UserToGroupService) {
    super(_userToGroupService);
  }
}
