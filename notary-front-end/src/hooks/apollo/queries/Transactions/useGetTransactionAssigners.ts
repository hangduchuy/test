/* eslint-disable @typescript-eslint/explicit-module-boundary-types */
import { GET_TRANSACTION_ASSIGNERS } from 'services/graphql/queries/user.query';
import type { IUser } from 'types/user';

import { UseQueryWrapperGenerator, UseTableWrapperGenerator } from '../../queryGenerator';

const QUERY = GET_TRANSACTION_ASSIGNERS;

type ReturnedQueryDataType = {
  findUserEntity: { data: IUser[] };
};

export const UseQueryGetTransactionAssigners = UseQueryWrapperGenerator<ReturnedQueryDataType>(QUERY);

export const useTableGetTransactionAssigners = UseTableWrapperGenerator(QUERY, {
  defaultQueryProps: {
    fetchPolicy: 'cache-and-network',
  },
});
