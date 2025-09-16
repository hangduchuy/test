/* eslint-disable @typescript-eslint/explicit-module-boundary-types */
import { GET_TRANSACTIONS_MINIMAL_FOR_CLONING } from 'services/graphql/queries/transactions.query';

import { UseTableWrapperGenerator } from '../../queryGenerator';

const QUERY = GET_TRANSACTIONS_MINIMAL_FOR_CLONING;

export const useTableGetTransactionsMinimal = UseTableWrapperGenerator(QUERY);
