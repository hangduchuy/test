import { UseQueryWrapperGenerator } from 'hooks/apollo/queryGenerator';
import { GET_APPOINTMENTS_FOR_NOTARY } from 'services/graphql/queries/appointment.query';
import type { IAppointment } from 'types/appointments';
import type { IGraphQLResponseData } from 'utils/types';

const QUERY = GET_APPOINTMENTS_FOR_NOTARY;

type ReturnedDataType = {
  findAppointmentEntity: IGraphQLResponseData<IAppointment>;
};
export const useQueryGetAppointmentsForNotary = UseQueryWrapperGenerator<ReturnedDataType>(QUERY, {
  defaultQueryProps: {
    fetchPolicy: 'cache-and-network',
    nextFetchPolicy: 'cache-first',
  },
});
