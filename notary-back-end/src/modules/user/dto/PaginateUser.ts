import { Paginated } from '@common/utils';
import { ObjectType } from '@nestjs/graphql';

import { UserEntity } from '../user.entity';

@ObjectType()
export class PaginateUser extends Paginated(UserEntity) {}
