import { Field, Int, ObjectType, registerEnumType } from '@nestjs/graphql';
import { Column, Entity, ManyToOne } from 'typeorm';

import { AbstractEntity } from '../../common/abstract.entity';
import { ContactConstant } from '../../common/constants';
import { UniqueTypeByProperty } from '../../validators';
import { UserEntity } from '../user/user.entity';

registerEnumType(ContactConstant.NumberType, { name: 'NumberType' });

@Entity({ name: 'contacts' })
@ObjectType('Contact')
export default class ContactEntity extends AbstractEntity {
  @Column()
  @Field({ nullable: true })
  number: string;

  @Column()
  @UniqueTypeByProperty<ContactEntity>('user')
  @Field({ nullable: true })
  type: string;

  @Column({ type: 'enum', enum: ContactConstant.NumberType })
  @Field(() => ContactConstant.NumberType, { nullable: true })
  numberType: ContactConstant.NumberType;

  @Column()
  @Field(() => Int, { nullable: true })
  priority: number;

  @ManyToOne(() => UserEntity, (user) => user.contacts)
  user: UserEntity;

  @Column()
  userId: string;

  static relations?: string[];
}
