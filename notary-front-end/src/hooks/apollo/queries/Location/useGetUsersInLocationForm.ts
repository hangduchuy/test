import { UseInfiniteWrapperGenerator } from 'hooks/apollo/queryGenerator';
import { GET_USERS_IN_LOCATION_FORM } from 'services/graphql/queries/user.query';

const QUERY = GET_USERS_IN_LOCATION_FORM;
export const useInfiniteGetUsersInLocationForm = UseInfiniteWrapperGenerator(QUERY);
