import { DefaultSortFields } from '@common/dto/AbstractSortField';
import { PartialSortFields } from '@common/types';
import { InputType } from '@nestjs/graphql';

import NegotiationEntity from '../negotiation.entity';

@InputType()
export default class NegotiationSortFields extends DefaultSortFields implements PartialSortFields<NegotiationEntity> {}
