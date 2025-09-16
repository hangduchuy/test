import { AbstractService } from '@common/abstract.service';
import { UserEntity } from '@modules/user/user.entity';
import UserGroupEntity from '@modules/userGroup/userGroup.entity';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import UserToGroupEntity from './userToGroup.entity';

@Injectable()
export default class UserToGroupService extends AbstractService<UserToGroupEntity> {
  constructor(
    @InjectRepository(UserToGroupEntity)
    private readonly _userToGroupRepository: Repository<UserToGroupEntity>,
    @InjectRepository(UserGroupEntity)
    private readonly _userGroupRepository: Repository<UserGroupEntity>,
    @InjectRepository(UserEntity)
    private readonly _userRepository: Repository<UserEntity>,
  ) {
    super(_userToGroupRepository);
  }

  async getUsersOfGroup(group: UserGroupEntity): Promise<UserEntity[]> {
    return this._userRepository
      .createQueryBuilder('user')
      .innerJoinAndSelect('user.userToGroups', 'userToGroup', 'userToGroup.group = :group', {
        group: group.id,
      })
      .getMany();
  }

  async getGroupsOfUser(user: UserEntity): Promise<UserGroupEntity[]> {
    return this._userGroupRepository
      .createQueryBuilder('userGroup')
      .innerJoinAndSelect('userGroup.userToGroups', 'userToGroup', 'userToGroup.user = :user', {
        user: user.id,
      })
      .getMany();
  }
}
