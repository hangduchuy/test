import { GET_NEGOTIATIONS_IN_NOTARY_ASSIGNMENTS } from 'services/graphql/queries/negotiation.query';
import type { Negotiation } from 'types/negotiation';
import type { IGraphQLResponseData } from 'utils/types';

import { UseQueryWrapperGenerator } from '../../queryGenerator';

type ReturnedQueryDataType = {
  findNegotiationsInNotaryAssignment: IGraphQLResponseData<Negotiation>;
};

export const useQueryGetNegotiations = UseQueryWrapperGenerator<ReturnedQueryDataType>(
  GET_NEGOTIATIONS_IN_NOTARY_ASSIGNMENTS,
  {
    defaultQueryProps: {
      fetchPolicy: 'cache-and-network',
    },
  },
);
