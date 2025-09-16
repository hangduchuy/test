import { AbstractService } from '@common/abstract.service';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import UserGroupEntity from './userGroup.entity';

@Injectable()
export default class UserGroupService extends AbstractService<UserGroupEntity> {
  constructor(
    @InjectRepository(UserGroupEntity)
    private readonly _userGroupRepository: Repository<UserGroupEntity>,
  ) {
    super(_userGroupRepository);
  }
}
