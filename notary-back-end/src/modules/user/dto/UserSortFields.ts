import { Field, InputType } from '@nestjs/graphql';
import { IsEnum } from 'class-validator';

import { OrderConstant } from '../../../common/constants';
import { DefaultSortFields } from '../../../common/dto/AbstractSortField';
import { PartialSortFields } from '../../../common/types';
import { UserEntity } from '../user.entity';

@InputType()
export default class UserSortFields
  extends DefaultSortFields
  implements PartialSortFields<Omit<UserEntity, 'password'>> {
  @IsEnum(OrderConstant)
  @Field(() => OrderConstant, { nullable: true })
  email: OrderConstant;

  @IsEnum(OrderConstant)
  @Field(() => OrderConstant, { nullable: true })
  firstName: OrderConstant;

  @IsEnum(OrderConstant)
  @Field(() => OrderConstant, { nullable: true })
  lastName: OrderConstant;

  @IsEnum(OrderConstant)
  @Field(() => OrderConstant, { nullable: true })
  role: OrderConstant;

  @IsEnum(OrderConstant)
  @Field(() => OrderConstant, { nullable: true })
  status: OrderConstant;

  /* ============= Use in invoice ============== */
  @IsEnum(OrderConstant)
  @Field(() => OrderConstant, { nullable: true })
  name: OrderConstant;

  @IsEnum(OrderConstant)
  @Field(() => OrderConstant, { nullable: true })
  appointmentCount: OrderConstant;

  @IsEnum(OrderConstant)
  @Field(() => OrderConstant, { nullable: true })
  total: OrderConstant;

  @IsEnum(OrderConstant)
  @Field(() => OrderConstant, { nullable: true })
  paid: OrderConstant;

  @IsEnum(OrderConstant)
  @Field(() => OrderConstant, { nullable: true })
  balance: OrderConstant;

  @IsEnum(OrderConstant)
  @Field(() => OrderConstant, { nullable: true })
  companyRole?: OrderConstant;
}
