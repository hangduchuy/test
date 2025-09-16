import { Paginated } from '@common/utils';
import { ObjectType } from '@nestjs/graphql';

import NegotiationEntity from '../negotiation.entity';

@ObjectType()
export class PaginateNegotiation extends Paginated(NegotiationEntity) {}
