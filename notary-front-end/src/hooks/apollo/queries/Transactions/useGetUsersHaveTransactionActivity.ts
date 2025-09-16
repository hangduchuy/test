import { UseInfiniteWrapperGenerator } from 'hooks/apollo/queryGenerator';
import { GET_USERS_HAVE_TRANSACTION_ACTIVITY } from 'services/graphql/queries/user.query';

const QUERY = GET_USERS_HAVE_TRANSACTION_ACTIVITY;
export const useInfiniteGetUsersHaveTransactionActivity = UseInfiniteWrapperGenerator(QUERY);
