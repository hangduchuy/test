import { GET_NEGOTIATIONS_IN_NOTARY_ASSIGNMENTS } from 'services/graphql/queries/negotiation.query';

import { UseInfiniteWrapperGenerator } from '../../queryGenerator';

export const useInfiniteQueryGetNegotiations = UseInfiniteWrapperGenerator(GET_NEGOTIATIONS_IN_NOTARY_ASSIGNMENTS, {
  defaultQueryProps: {
    fetchPolicy: 'cache-and-network',
    nextFetchPolicy: 'cache-first',
  },
});
