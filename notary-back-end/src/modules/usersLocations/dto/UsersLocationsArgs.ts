 
import AbstractArgs from '@common/dto/AbstractArgs';
import { ArgsType, Field } from '@nestjs/graphql';

@ArgsType()
export default class UsersLocationsArgs extends AbstractArgs {
  @Field({ nullable: true })
  manageUsersPermission: boolean;

  @Field({ nullable: true })
  manageLocationsPermission: boolean;

  @Field({ nullable: true })
  clientPermission: boolean;

  @Field({ nullable: true })
  user: string;

  @Field({ nullable: true })
  location: string;
}
