import { ThunderboltOutlined } from '@ant-design/icons';
import { useMutation } from '@apollo/client';
import CircularProgress from 'components/CircularProgress';
import ButtonWithSpinner from 'components/common/ButtonWithSpinner';
import { NUMBER_OF_NOTARY_REFRESHING_TIME } from 'constants/appointment';
import { Color } from 'constants/color';
import ROUTES from 'constants/route';
import React, { useEffect } from 'react';
import { useHistory } from 'react-router-dom';
import { UPDATE_APPOINTMENT } from 'services/graphql/mutations/appointments';
import type { IAppointment } from 'types/appointments';
import { AutoAssignStatus } from 'types/appointments';
import type { GeneralFunction } from 'types/common';
import { defaultNotification } from 'utils';

const AutoAssignButton: React.FC<{
  appointment: IAppointment;
  refetchAppointment?: GeneralFunction;
  startPolling?: GeneralFunction;
  stopPolling?: GeneralFunction;
}> = ({ appointment, startPolling, stopPolling, refetchAppointment }) => {
  const [changeAutoAssign] = useMutation(UPDATE_APPOINTMENT);
  const history = useHistory();

  const handleAutomateAssign = (autoAssignStatus: AutoAssignStatus) => {
    if (autoAssignStatus === AutoAssignStatus.RUNNING) {
      startPolling?.(NUMBER_OF_NOTARY_REFRESHING_TIME);
    } else if (autoAssignStatus === AutoAssignStatus.PAUSE) {
      stopPolling?.();
    }

    changeAutoAssign({
      variables: {
        updatedDoc: {
          autoAssignStatus,
        },
        filter: {
          id: appointment.id,
        },
      },
      onCompleted() {
        if (autoAssignStatus !== AutoAssignStatus.NONE) {
          let notificationMessage = 'Enable automate assign successfully!';
          if (autoAssignStatus === AutoAssignStatus.PAUSE) {
            notificationMessage = 'Disable automate assign successfully!';
          }
          defaultNotification({ success: notificationMessage });
        }
        // Refetch appointment to get first assignment status after 5s
        setTimeout(() => {
          refetchAppointment?.();
        }, 5000);
      },
      onError(error) {
        console.log(error);
        defaultNotification({ failure: 'The process failed due to an error' });
      },
    });
  };

  useEffect(() => {
    switch (appointment.autoAssignStatus) {
      case AutoAssignStatus.RUNNING:
        startPolling?.(NUMBER_OF_NOTARY_REFRESHING_TIME);
        break;
      case AutoAssignStatus.NONE:
      case AutoAssignStatus.PAUSE:
      default:
        stopPolling?.();
        break;
    }
  }, [appointment]);

  switch (appointment.autoAssignStatus) {
    case AutoAssignStatus.NONE:
      return (
        <span className='hover:opacity-80'>
          <ButtonWithSpinner
            style={{
              padding: 10,
            }}
            width='120'
            onClick={(e) => {
              e.stopPropagation();
              handleAutomateAssign(AutoAssignStatus.RUNNING);
            }}>
            <ThunderboltOutlined />
            Automate Assign
          </ButtonWithSpinner>
        </span>
      );
    case AutoAssignStatus.RUNNING:
      return (
        <div className='flex items-center gap-4'>
          <div className='w-10'>
            <CircularProgress width='40' height='40' position='end' />
          </div>
          <ButtonWithSpinner
            borderColor={Color.WARNING}
            bgColor={Color.WARNING}
            borderColorOnHover={Color.WARNING}
            onClick={(e) => {
              e.stopPropagation();
              handleAutomateAssign(AutoAssignStatus.PAUSE);
            }}>
            Pause
          </ButtonWithSpinner>
        </div>
      );
    case AutoAssignStatus.PAUSE:
      return (
        <>
          <ButtonWithSpinner
            bgColor={Color.BLUE}
            borderColor={Color.BLUE}
            borderColorOnHover={Color.BLUE}
            onClick={(e) => {
              e.stopPropagation();
              handleAutomateAssign(AutoAssignStatus.RUNNING);
            }}>
            Resume
          </ButtonWithSpinner>
          <ButtonWithSpinner
            bgColor={Color.ORANGE}
            borderColor={Color.ORANGE}
            borderColorOnHover={Color.ORANGE}
            onClick={(e) => {
              e.stopPropagation();
              handleAutomateAssign(AutoAssignStatus.NONE);
              if (history.action !== 'POP') {
                history.goBack();
              } else {
                history.push(ROUTES.TRANSACTIONS);
              }
            }}>
            Cancel
          </ButtonWithSpinner>
        </>
      );
    default:
      return null;
  }
};

export default React.memo(AutoAssignButton);
