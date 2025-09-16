import { UseQueryWrapperGenerator } from 'hooks/apollo/queryGenerator';
import { GET_APPOINTMENT } from 'services/graphql/queries/appointment.query';
import type { IAppointment } from 'types/appointments';

const QUERY = GET_APPOINTMENT;

type ReturnedDataType = {
  findOneAppointmentEntity: IAppointment;
};
export const useQueryGetAppointment = UseQueryWrapperGenerator<ReturnedDataType>(QUERY, {
  defaultQueryProps: {
    variables: {
      pagination: { take: 50 },
    },
  },
});
