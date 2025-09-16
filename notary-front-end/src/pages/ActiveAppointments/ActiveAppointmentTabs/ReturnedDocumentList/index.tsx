import ReturnedDocument from 'components/ReturnedDocument';
import { FORMAT_DATE_TIME_US_FOR_DISPLAY } from 'constants/days';
import { useQueryGetAppointments } from 'hooks/apollo/queries/Appointments/useGetAppointments';
import moment from 'moment';
import React from 'react';

const ReturnDocumentList: React.FC = () => {
  const { data: appointmentData } = useQueryGetAppointments();
  const appointments = appointmentData?.findAppointmentEntity?.data || [];
  return (
    <div>
      {appointments.length > 0 &&
        appointments.map((appointment) => (
          <div key={appointment.id}>
            <div className='p-4 text-lg font-medium'>
              Appointment {appointment.description} - {moment(appointment.date).format(FORMAT_DATE_TIME_US_FOR_DISPLAY)}
            </div>
            <div className='px-4 sm:px-0'>
              <ReturnedDocument key={appointment.id} appointment={appointment as any} />
            </div>
          </div>
        ))}
    </div>
  );
};

export default ReturnDocumentList;
