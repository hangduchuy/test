import { Field, ObjectType } from '@nestjs/graphql';

import { UserEntity } from './user.entity';

@ObjectType('Notary')
export default class NotaryEntity extends UserEntity {
  @Field({ nullable: true })
  transactionDistance: number = 0;
}
