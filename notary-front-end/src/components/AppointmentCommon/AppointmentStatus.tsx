/* eslint-disable no-nested-ternary */
import React from 'react';
import { AppointmentStatus } from 'services/graphql/_generated_/hooks-types';
import type { AppointmentStatusTypes } from 'types/appointments';
import { AutoAssignStatus } from 'types/appointments';
import { camelCaseText } from 'utils';

const AppointmentStatusComponent: React.FC<{
  status?: AppointmentStatusTypes;
  autoAssignStatus?: AutoAssignStatus;
}> = ({ status, autoAssignStatus }) => {
  if (!status) return null;
  const isAssigning = autoAssignStatus === AutoAssignStatus.RUNNING;
  switch (status) {
    case AppointmentStatus.OPEN:
    case AppointmentStatus.REQUESTED: {
      const displayStatus = isAssigning
        ? 'REQUESTING'
        : status === AppointmentStatus.REQUESTED
        ? 'REQUEST PENDING'
        : status;
      return (
        <div className={isAssigning || status === AppointmentStatus.OPEN ? 'text-secondary-color' : 'text-yellow-500'}>
          {camelCaseText(displayStatus)}
        </div>
      );
    }
    case AppointmentStatus.APPROVED:
    case AppointmentStatus.COMPLETED:
      return <div className='text-active-color'>{camelCaseText(status)}</div>;
    default:
      return null;
  }
};
export default AppointmentStatusComponent;
