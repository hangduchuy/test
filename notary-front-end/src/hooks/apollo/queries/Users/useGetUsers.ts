import { UseTableWrapperGenerator } from 'hooks/apollo/queryGenerator';
import { GET_USERS } from 'services/graphql/queries/user.query';

const QUERY = GET_USERS;
export const useTableGetUsers = UseTableWrapperGenerator(QUERY);
