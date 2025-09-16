 
import { Field, InputType, registerEnumType } from '@nestjs/graphql';

import { OrderConstant } from '../constants';
import { PartialSortFields } from '../types';

registerEnumType(OrderConstant, { name: 'OrderConstant' });

@InputType()
export class DefaultSortFields {
  @Field(() => OrderConstant, { nullable: true })
  id?: OrderConstant;

  @Field(() => OrderConstant, { nullable: true })
  createdAt?: OrderConstant;

  @Field(() => OrderConstant, { nullable: true })
  updatedAt?: OrderConstant;
}

export default abstract class AbstractSort<T> {
  order?: PartialSortFields<T>;
}
