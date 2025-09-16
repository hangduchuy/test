import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Column, Entity, ManyToOne } from 'typeorm';

import { AbstractEntity } from '../../common/abstract.entity';
import { UniqueTypeByProperty } from '../../validators';
import { UserEntity } from '../user/user.entity';

@Entity({ name: 'emails' })
@ObjectType('Email')
export default class EmailEntity extends AbstractEntity {
  @Column()
  @Field({ nullable: true })
  address: string;

  @Column()
  @UniqueTypeByProperty<EmailEntity>('user')
  @Field({ nullable: true })
  type: string;

  @Column()
  @Field(() => Int, { nullable: true })
  priority: number;

  @ManyToOne(() => UserEntity, (user) => user.contacts)
  user: string;

  static relations?: string[];
}
