import { AbstractEntity } from '@common/abstract.entity';
import UserToGroupEntity from '@modules/userToGroup/userToGroup.entity';
import { Field, ObjectType } from '@nestjs/graphql';
import { Column, Entity, OneToMany } from 'typeorm';

@Entity({ name: 'user_groups' })
@ObjectType('UserGroup')
export default class UserGroupEntity extends AbstractEntity {
  @Column({ nullable: true })
  @Field({ nullable: true })
  name: string;

  @OneToMany(() => UserToGroupEntity, (userToGroup) => userToGroup.group)
  userToGroups: UserToGroupEntity[];
}
