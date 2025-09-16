/* eslint-disable @typescript-eslint/explicit-module-boundary-types */
import { GET_LOGGER } from 'services/graphql/queries/logger.query';

import { UseTableWrapperGenerator } from '../../queryGenerator';

const QUERY = GET_LOGGER;

export const useTableLogger = UseTableWrapperGenerator(QUERY, {
  defaultQueryProps: {
    fetchPolicy: 'cache-and-network',
  },
});
