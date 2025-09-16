import { UseQueryWrapperGenerator } from 'hooks/apollo/queryGenerator';
import { GET_SERVICE_TYPES } from 'services/graphql/queries/services.query';
import type { IService } from 'types/services';

const QUERY = GET_SERVICE_TYPES;

type ReturnedDataType = { findServiceTypeEntity: { data: IService[] } };
export const useQueryGetServiceTypes = UseQueryWrapperGenerator<ReturnedDataType>(QUERY, {
  defaultQueryProps: {
    variables: { pagination: { take: 50 } },
    fetchPolicy: 'cache-and-network',
  },
});
