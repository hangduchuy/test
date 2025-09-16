import { ArgsType, Field } from '@nestjs/graphql';

@ArgsType()
export default class SignedUrlFileArgs {
  @Field()
  name: string;

  @Field()
  type: string;

  @Field()
  userId: string;

  @Field(() => Boolean, { nullable: true })
  isAvatar?: boolean;

  @Field(() => String, { nullable: true })
  documentId?: string;

  @Field(() => String, { nullable: true })
  companyId?: string;
}
