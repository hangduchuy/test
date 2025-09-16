import { AbstractEntity } from '@common/abstract.entity';
import { UserEntity } from '@modules/user/user.entity';
import UserGroupEntity from '@modules/userGroup/userGroup.entity';
import { ObjectType } from '@nestjs/graphql';
import { Entity, ManyToOne } from 'typeorm';

@Entity({ name: 'user_to_groups' })
@ObjectType('UserToGroup')
export default class UserToGroupEntity extends AbstractEntity {
  /* Custom fields */

  @ManyToOne(() => UserGroupEntity, (group) => group.userToGroups)
  group: string;

  @ManyToOne(() => UserEntity, (user) => user.userToGroups)
  user: string;
}
