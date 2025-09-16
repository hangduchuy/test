import { UseLazyQueryWrapperGenerator } from 'hooks/apollo/queryGenerator';
import { GET_DASHBOARD_DATA_FOR_ADMIN } from 'services/graphql/queries/dashboard.query';

const QUERY = GET_DASHBOARD_DATA_FOR_ADMIN;

type ReturnedDataType = {
  findUserEntity: {
    meta: {
      itemCount: number;
    };
  };
  findTransactionEntity: {
    meta: {
      itemCount: number;
    };
  };
};

export const useLazyQueryGetDashboardDataForAdmin = UseLazyQueryWrapperGenerator<ReturnedDataType>(QUERY);
