import { UseTableWrapperGenerator } from 'hooks/apollo/queryGenerator';
import { GetTransactionsDocument } from 'services/graphql/_generated_/hooks-types';

const QUERY = GetTransactionsDocument;
export const useTableGetTransactions = UseTableWrapperGenerator(QUERY, {
  defaultQueryProps: {
    fetchPolicy: 'cache-and-network',
    nextFetchPolicy: 'cache-first',
  },
});
