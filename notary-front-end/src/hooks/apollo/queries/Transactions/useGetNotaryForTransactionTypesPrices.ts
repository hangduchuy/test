import { UseInfiniteWrapperGenerator } from 'hooks/apollo/queryGenerator';
import { GET_NOTARY_FOR_TRANSACTION_TYPES_PRICES } from 'services/graphql/queries/user.query';

const QUERY = GET_NOTARY_FOR_TRANSACTION_TYPES_PRICES;

export const useInfiniteGetNotaryForTransactionTypesPrices = UseInfiniteWrapperGenerator(QUERY);
