import AbstractInput from '@common/dto/AbstractInput';
import { Field, InputType } from '@nestjs/graphql';

@InputType('UsersLocationsInput')
export default class UsersLocationsInput extends AbstractInput {
  @Field({ nullable: true })
  manageUsersPermission?: boolean;

  @Field({ nullable: true })
  manageLocationsPermission?: boolean;

  @Field({ nullable: true })
  clientPermission?: boolean;

  @Field({ nullable: true })
  user?: string;

  @Field({ nullable: true })
  location?: string;
}
