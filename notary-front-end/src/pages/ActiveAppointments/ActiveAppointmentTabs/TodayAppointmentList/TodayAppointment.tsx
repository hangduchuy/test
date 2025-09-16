import { DeleteFilled, EditFilled } from '@ant-design/icons';
import classNames from 'classnames';
import ContactNLabelButtons from 'components/AppointmentCommon/ContactNLabelButtons';
import { useCommonActionButtonsForAppointments } from 'components/AppointmentCommon/useCommonActionButtonsForAppointments';
import CardActionButtonContainer from 'components/AppointmentsTabs/CardActionButtonContainer';
import MapDirection from 'components/MapDirection';
import usStates from 'constants/usStates';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import get from 'lodash/get';
import moment from 'moment';
import { getNotaryButtonAction } from 'pages/ActiveAppointments/ActiveAppointmentTabs/utils';
import React, { useEffect, useMemo, useState } from 'react';
import { AppointmentStatus } from 'services/graphql/_generated_/hooks-types';
import type { INotaryAppointmentType } from 'types/appointments';
import { RoleEnum } from 'types/user';

const TodayAppointment: React.FC<INotaryAppointmentType> = ({
  appointment,
  isMobile,
  transactionTypesData,
  refetchAppointmentData,
  editAppointmentClick,
  deleteAppointmentClick,
}) => {
  const userId = useCurrentLoggedInUser().id;
  // const type = appointmentTypeOptionsArray.find((sc) => sc.value === appointment?.type)?.label || '';
  const user = useCurrentLoggedInUser();

  const {
    contactClick,
    shippingLabelClick,
    viewRatingClick,
    generateShippingLabelLoading,
    Modal,
    AppointmentActionButtons,
    appointmentCardClick,
    assignNotaryClick,
  } = useCommonActionButtonsForAppointments({ appointment, refetch: refetchAppointmentData, transactionTypesData });
  const unreadMessageCount = appointment.chatRoom?.unreadMessagesCount;

  const appointmentDateTime = moment(appointment.date);
  const appointmentDuration = appointment.duration;
  const appointmentTime = appointmentDateTime.format(`h:mm A`);
  const appointmentDateTimeAsMilliseconds = appointmentDateTime.valueOf();
  const [minuteDifference, setMinuteDifferent] = useState(
    Math.ceil((appointmentDateTimeAsMilliseconds - Date.now()) / 60000),
  );
  const appointmentStatus = useMemo(() => {
    const current = Date.now();
    if (
      appointmentDateTime
        .clone()
        .add((appointmentDuration || 0) / 3600, 'h')
        .isBefore(current)
    ) {
      return ['PAST'];
    }
    if (minuteDifference) {
      if (minuteDifference < 60 && minuteDifference > 0) {
        return [
          'In',
          <div key='minute' className='highlight'>
            {minuteDifference}
            <span className='sup'>min</span>
          </div>,
          appointmentTime,
        ];
      }
      if (minuteDifference < 0) {
        return ['NOW'];
      }
    }
    const timeWithSuffix = appointmentTime.split(' ');
    return [
      'At',
      <div key='minute' className='highlight'>
        {timeWithSuffix[0]}
      </div>,
      timeWithSuffix[1],
    ];
  }, [appointment.date, minuteDifference]);

  useEffect(() => {
    const intervalCheckClock = setInterval(() => {
      const nowDiff = Math.ceil((appointmentDateTimeAsMilliseconds - Date.now()) / 60000);
      setMinuteDifferent(nowDiff);
    }, 1000);
    return () => {
      clearInterval(intervalCheckClock);
    };
  }, []);

  const appointmentAddress = appointment.address;
  const isAppointmentAccepted = userId === appointment.notary?.id;

  const isSignatoryAppointmentAccepted = !!appointment?.assignedSignatories?.some((sig) => sig.id === userId);

  const isSignatoryCreateAppointment = isSignatoryAppointmentAccepted && !!appointment.signatoryTransactionType;
  const isEdit = Boolean(editAppointmentClick && appointment.status !== AppointmentStatus.APPROVED);
  const isDelete = Boolean(deleteAppointmentClick && appointment.status !== AppointmentStatus.APPROVED);
  const isAppointmentEditable =
    appointment.status === AppointmentStatus.OPEN || appointment.status === AppointmentStatus.REQUESTED;

  return (
    <>
      {Modal}
      <div
        className='today-appointment appointment-card'
        onClick={(e) => {
          e.stopPropagation();
          appointmentCardClick();
        }}>
        <div className='time'>
          {appointmentStatus.map((status, index) => {
            const className = classNames({
              'past-status': status === 'PAST',
              'now-status': status === 'NOW',
            });
            return (
              <div className={className} key={index}>
                {status}
              </div>
            );
          })}
        </div>
        <div className='appointment-map'>
          <MapDirection
            hideDirectionBox
            style={{ width: !isMobile ? '150px' : '100%', height: !isMobile ? '100%' : '150px' }}
            location={appointmentAddress}
          />
        </div>
        <div className='appointment-info'>
          <div className='appointment-info-description'>
            {user.role === RoleEnum.SIGNATORY ? 'Signatory Appointment' : 'Notary Appointment'}
          </div>
          <div className='appointment-info-address'>
            {appointment.address.address1}
            {appointment.address.address2 ? ` ${appointmentAddress.address1}` : ''}
          </div>
          <div className='appointment-info-city-state'>
            {appointmentAddress.city}, {get(usStates, appointmentAddress.state)}
          </div>
          {(isAppointmentAccepted || isSignatoryAppointmentAccepted) && (
            <ContactNLabelButtons
              viewRatingClick={viewRatingClick}
              contactClick={contactClick}
              shippingLabelClick={shippingLabelClick}
              shippingLabelLoading={generateShippingLabelLoading}
              containerClassName='contact-label-button'
              unreadMessageCount={unreadMessageCount}
              appointment={appointment}
            />
          )}
          {getNotaryButtonAction(appointment, assignNotaryClick, isSignatoryCreateAppointment)}
        </div>
        <div className='appointment-info-action-buttons'>
          {isSignatoryCreateAppointment && isAppointmentEditable && (isEdit || isDelete) ? (
            <div className='flex'>
              <CardActionButtonContainer
                onClick={(e) => {
                  e.stopPropagation();
                  editAppointmentClick?.(appointment);
                }}
                color='#038fde'>
                <EditFilled className='text-base' />
              </CardActionButtonContainer>
              <CardActionButtonContainer
                onClick={(e) => {
                  e.stopPropagation();
                  deleteAppointmentClick?.(appointment);
                }}
                color='#FF0000'>
                <DeleteFilled className='text-base' />
              </CardActionButtonContainer>
            </div>
          ) : (
            <AppointmentActionButtons />
          )}
        </div>
      </div>
    </>
  );
};

export default TodayAppointment;
