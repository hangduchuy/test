import { UseQueryWrapperGenerator } from 'hooks/apollo/queryGenerator';
import { GET_DASHBOARD_APPOINTMENT_COUNT_FOR_CLIENT } from 'services/graphql/queries/dashboard.query';

const QUERY = GET_DASHBOARD_APPOINTMENT_COUNT_FOR_CLIENT;

type ReturnedDataType = {
  findAppointmentEntity: { meta: { itemCount: number } };
};
export const useQueryGetDashboardAppointmentCountForClient = UseQueryWrapperGenerator<ReturnedDataType>(QUERY);
