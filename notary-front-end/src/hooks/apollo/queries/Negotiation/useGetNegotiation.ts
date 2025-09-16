import { GET_NEGOTIATION } from 'services/graphql/queries/negotiation.query';
import type { Negotiation } from 'types/negotiation';

import { UseQueryWrapperGenerator } from '../../queryGenerator';

type ReturnedQueryDataType = {
  findOneNegotiationEntity: Negotiation;
};

export const useQueryGetNegotiation = UseQueryWrapperGenerator<ReturnedQueryDataType>(GET_NEGOTIATION, {
  defaultQueryProps: {
    fetchPolicy: 'cache-and-network',
  },
});
