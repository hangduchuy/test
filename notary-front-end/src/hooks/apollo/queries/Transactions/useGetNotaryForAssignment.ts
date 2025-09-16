import { UseTableWrapperGenerator } from 'hooks/apollo/queryGenerator';
import { GET_NOTARY_FOR_ASSIGNMENT } from 'services/graphql/queries/user.query';

const QUERY = GET_NOTARY_FOR_ASSIGNMENT;

export const useTableGetNotaryForAssignment = UseTableWrapperGenerator(QUERY);
