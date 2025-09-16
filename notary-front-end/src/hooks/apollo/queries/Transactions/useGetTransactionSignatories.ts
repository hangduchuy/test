import {
  UseInfiniteWrapperGenerator,
  UseManyWrapperGenerator,
  UseTableWrapperGenerator,
} from 'hooks/apollo/queryGenerator';
import { GET_TRANSACTION_SIGNATORIES } from 'services/graphql/queries/user.query';

const QUERY = GET_TRANSACTION_SIGNATORIES;

export const useTableGetTransactionSignatories = UseTableWrapperGenerator(QUERY);
export const useInfiniteGetTransactionSignatories = UseInfiniteWrapperGenerator(QUERY);
export const useManyGetTransactionSignatories = UseManyWrapperGenerator(QUERY);
