import ReturnedDocument from 'components/ReturnedDocument';
import { FORMAT_DATE_TIME_US_FOR_DISPLAY } from 'constants/days';
import moment from 'moment';
import React from 'react';
import type { IAppointment } from 'types/appointments';
import type { ICommonTransactionTabProps } from 'types/transaction';

const TransactionScannedDocsTab: React.FC<ICommonTransactionTabProps> = ({ transaction }) => {
  const appointments = transaction?.appointments || [];
  return (
    <div className='h-full overflow-y-auto'>
      <div>
        {appointments.length > 0 &&
          appointments.map((appointment) => (
            <div key={appointment.id}>
              <div className='p-4 text-lg font-medium'>
                Appointment {appointment.description} -
                {moment(appointment.date).format(FORMAT_DATE_TIME_US_FOR_DISPLAY)}
              </div>
              <div className='px-4 sm:px-0'>
                <ReturnedDocument key={appointment.id} appointment={appointment as unknown as IAppointment} />
              </div>
            </div>
          ))}
      </div>
    </div>
  );
};

export default React.memo(TransactionScannedDocsTab);
