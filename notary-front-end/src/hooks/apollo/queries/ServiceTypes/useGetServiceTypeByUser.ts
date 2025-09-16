import { UseQueryWrapperGenerator } from 'hooks/apollo/queryGenerator';
import { GET_SERVICE_TYPE_BY_USER } from 'services/graphql/queries/services.query';
import { OrderEnum } from 'types/common';
import type { IService } from 'types/services';

const QUERY = GET_SERVICE_TYPE_BY_USER;

type QueryReturnedDataType = { findServiceTypeByClientCompany: { data: IService[] } };

export const useQueryGetServiceTypeByUser = UseQueryWrapperGenerator<QueryReturnedDataType>(QUERY, {
  defaultQueryProps: {
    variables: {
      order: {
        createdAt: OrderEnum.ASC,
      },
      pagination: { take: 50 },
    },
    fetchPolicy: 'cache-and-network',
  },
});
