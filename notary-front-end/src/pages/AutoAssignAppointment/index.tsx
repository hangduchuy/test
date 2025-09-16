import AutoAssignComponent from 'components/AutoAssignAppointment/AutoAssignAppointment';
import CircularProgress from 'components/CircularProgress';
import { useQueryGetAppointment } from 'hooks/apollo/queries/Appointments/useGetAppointment';
import React from 'react';
import { useParams } from 'react-router';

const AutoAssignAppointment: React.FC = () => {
  const params: Record<string, string> = useParams();
  const appointmentIdFromParams = params?.id;

  const {
    data: appointmentData,
    refetch: refetchAppointment,
    loading: getAppointmentLoading,
    startPolling,
    stopPolling,
  } = useQueryGetAppointment({
    variables: {
      id: appointmentIdFromParams,
    },
  });

  const appointment = appointmentData?.findOneAppointmentEntity;

  if (getAppointmentLoading) {
    return <CircularProgress />;
  }
  return (
    <>
      {appointment && (
        <AutoAssignComponent
          appointment={appointment}
          refetchAppointment={refetchAppointment}
          startPolling={startPolling}
          stopPolling={stopPolling}
        />
      )}
    </>
  );
};
export default React.memo(AutoAssignAppointment);
