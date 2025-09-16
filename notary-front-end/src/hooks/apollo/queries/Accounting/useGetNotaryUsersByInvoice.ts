/* eslint-disable @typescript-eslint/explicit-module-boundary-types */
import { GET_NOTARY_USERS_BY_INVOICE } from 'services/graphql/queries/user.query';
import type { IUser } from 'types/user';

import { UseQueryWrapperGenerator, UseTableWrapperGenerator } from '../../queryGenerator';

const QUERY = GET_NOTARY_USERS_BY_INVOICE;

type ReturnedQueryDataType = {
  findInvoiceUserEntity: { data: IUser[] };
};

export const useQueryGetNotaryUsersByInvoice = UseQueryWrapperGenerator<ReturnedQueryDataType>(QUERY);
export const useTableGetNotaryUsersByInvoice = UseTableWrapperGenerator(QUERY, {
  defaultQueryProps: {
    fetchPolicy: 'cache-and-network',
  },
});
