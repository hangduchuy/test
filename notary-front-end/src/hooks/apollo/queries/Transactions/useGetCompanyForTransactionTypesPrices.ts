import { UseInfiniteWrapperGenerator } from 'hooks/apollo/queryGenerator';
import { GET_COMPANY_FOR_TRANSACTION_TYPES_PRICES } from 'services/graphql/queries/company.query';

const QUERY = GET_COMPANY_FOR_TRANSACTION_TYPES_PRICES;

export const useInfiniteGetCompanyForTransactionTypesPrices = UseInfiniteWrapperGenerator(QUERY);
