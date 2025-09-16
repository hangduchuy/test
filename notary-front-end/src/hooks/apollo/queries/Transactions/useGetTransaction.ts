import { UseQueryWrapperGenerator } from 'hooks/apollo/queryGenerator';
import { GET_TRANSACTION } from 'services/graphql/queries/transactions.query';
import type { ITransaction } from 'types/transaction';

const QUERY = GET_TRANSACTION;

type ReturnedDataType = { findOneTransactionEntity: ITransaction };
export const useQueryGetTransaction = UseQueryWrapperGenerator<ReturnedDataType>(QUERY, {
  defaultQueryProps: {
    fetchPolicy: 'cache-and-network',
    nextFetchPolicy: 'cache-first',
    pollInterval: 60000,
  },
});
