import { Repository } from 'typeorm';
import { EntityRepository } from 'typeorm/decorator/EntityRepository';

import UserToGroupEntity from './userToGroup.entity';

@EntityRepository(UserToGroupEntity)
export default class UserToGroupRepository extends Repository<UserToGroupEntity> {}
