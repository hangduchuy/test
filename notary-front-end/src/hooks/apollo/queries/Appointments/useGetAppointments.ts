import { UseQueryWrapperGenerator } from 'hooks/apollo/queryGenerator';
import type { IQuery } from 'services/graphql/_generated_/hooks-types';
import { GET_APPOINTMENTS } from 'services/graphql/queries/appointment.query';

const QUERY = GET_APPOINTMENTS;

type ReturnedDataType = Pick<IQuery, 'findAppointmentEntity'>;
export const useQueryGetAppointments = UseQueryWrapperGenerator<ReturnedDataType>(QUERY, {
  defaultQueryProps: {
    variables: {
      pagination: { take: 50 },
    },
  },
});
