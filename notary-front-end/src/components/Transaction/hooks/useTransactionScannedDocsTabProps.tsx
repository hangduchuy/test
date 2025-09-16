import ReturnedDocument from 'components/ReturnedDocument';
import { FORMAT_DATE_TIME_US_FOR_DISPLAY } from 'constants/days';
import moment from 'moment';
import React, { useMemo } from 'react';
import type { ITransaction } from 'types/transaction';

interface IUseTransactionScannedDocsTabProps {
  transaction?: ITransaction;
}

export const useTransactionScannedDocsTabProps = ({
  transaction,
}: IUseTransactionScannedDocsTabProps): { Table: JSX.Element } => {
  const appointments = transaction?.appointments || [];
  const AppointmentWithScannedDocTable = useMemo(
    () => (
      <div>
        {appointments.length > 0 &&
          appointments.map((appointment) => (
            <div key={appointment.id}>
              <div className='p-4 text-lg font-medium'>
                Appointment {appointment.description} -
                {moment(appointment.date).format(FORMAT_DATE_TIME_US_FOR_DISPLAY)}
              </div>
              <div className='px-4 sm:px-0'>
                <ReturnedDocument key={appointment.id} appointment={appointment} />
              </div>
            </div>
          ))}
      </div>
    ),
    [transaction?.appointments],
  );
  return {
    Table: AppointmentWithScannedDocTable,
  };
};
