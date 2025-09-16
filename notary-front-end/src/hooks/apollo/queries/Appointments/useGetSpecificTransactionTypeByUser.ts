import { UseQueryWrapperGenerator } from 'hooks/apollo/queryGenerator';
import { GET_SPECIFIC_TRANSACTION_TYPE_BY_USER } from 'services/graphql/queries/transactionTypes.query';
import type { ITransactionType } from 'types/services';

const QUERY = GET_SPECIFIC_TRANSACTION_TYPE_BY_USER;

type ReturnedDataType = {
  findTransactionTypeEntity: { data: ITransactionType[] };
};
export const useQueryGetSpecificTransactionTypeByUser = UseQueryWrapperGenerator<ReturnedDataType>(QUERY, {
  defaultQueryProps: {
    variables: {
      pagination: { take: 50 },
    },
  },
});
