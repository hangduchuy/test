import { UseSingleWrapperGenerator } from 'hooks/apollo/queryGenerator';
import { GET_SINGLE_TRANSACTION_TYPE } from 'services/graphql/queries/transactionTypes.query';

const QUERY = GET_SINGLE_TRANSACTION_TYPE;

export const useSingleGetTransactionType = UseSingleWrapperGenerator(QUERY);
