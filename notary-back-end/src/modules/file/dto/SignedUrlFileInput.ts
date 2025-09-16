import { Field, InputType } from '@nestjs/graphql';
import { IsInt, IsOptional, IsPositive } from 'class-validator';

@InputType()
export default class SignedUrlFileInput {
  @Field()
  name: string;

  @Field()
  type: string;

  @Field({ nullable: true })
  userId?: string;

  @Field({ nullable: true })
  uid?: string;

  @Field({ nullable: true })
  size?: number;

  @Field(() => Boolean, { nullable: true })
  isAvatar?: boolean;

  @Field({ nullable: true })
  documentId?: string;

  @Field({ nullable: true })
  companyId?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsInt()
  @IsPositive()
  order?: number;
}
