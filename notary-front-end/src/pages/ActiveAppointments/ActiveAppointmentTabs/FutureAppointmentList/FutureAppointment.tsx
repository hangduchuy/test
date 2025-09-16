import { DeleteFilled, EditFilled } from '@ant-design/icons';
import ContactNLabelButtons from 'components/AppointmentCommon/ContactNLabelButtons';
import { useCommonActionButtonsForAppointments } from 'components/AppointmentCommon/useCommonActionButtonsForAppointments';
import CardActionButtonContainer from 'components/AppointmentsTabs/CardActionButtonContainer';
import { processingAppointmentStatuses } from 'constants/appointment';
import { FORMAT_TIME } from 'constants/days';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import moment from 'moment';
import { getNotaryButtonAction } from 'pages/ActiveAppointments/ActiveAppointmentTabs/utils';
import React from 'react';
import { AppointmentStatus } from 'services/graphql/_generated_/hooks-types';
import type { INotaryAppointmentType } from 'types/appointments';
import { RoleEnum } from 'types/user';
import { formatCurrency, metersToMiles } from 'utils';
import { getAppointmentPrice, getNotaryPendingAssignmentPrice } from 'utils/appointment';

const FutureAppointment: React.FC<INotaryAppointmentType> = ({
  appointment,
  transactionTypesData,
  refetchAppointmentData,
  editAppointmentClick,
  deleteAppointmentClick,
}) => {
  const unreadMessageCount = appointment.chatRoom?.unreadMessagesCount;

  const currentUser = useCurrentLoggedInUser();
  // const appointmentAddress = appointment.address;
  const appointmentStartTime = moment(appointment.date).format(FORMAT_TIME).toString();
  const appointmentDuration = (appointment.duration || 0) / 3600;
  const appointmentEndTime = moment(appointment.date).add(appointmentDuration, 'h').format(FORMAT_TIME).toString();

  const isAppointmentAccepted = appointment.notary?.id === currentUser?.id;

  const {
    contactClick,
    AppointmentActionButtons,
    appointmentCardClick,
    generateShippingLabelLoading,
    shippingLabelClick,
    assignNotaryClick,
    Modal,
  } = useCommonActionButtonsForAppointments({
    refetch: refetchAppointmentData,
    appointment,
    transactionTypesData,
  });
  const user = useCurrentLoggedInUser();

  const isSignatoryAppointmentAccepted = appointment.assignedSignatories?.some((sig) => sig.id === user.id);
  const isSignatoryCreateAppointment = !!isSignatoryAppointmentAccepted && !!appointment.signatoryTransactionType;
  const isEdit = Boolean(editAppointmentClick && appointment.status !== AppointmentStatus.APPROVED);
  const isDelete = Boolean(deleteAppointmentClick && appointment.status !== AppointmentStatus.APPROVED);
  const isAppointmentEditable =
    appointment.status === AppointmentStatus.OPEN || appointment.status === AppointmentStatus.REQUESTED;

  const isProcessingAppointment = appointment?.status && processingAppointmentStatuses.includes(appointment.status);
  const appointmentPrice = isProcessingAppointment
    ? getNotaryPendingAssignmentPrice(appointment)
    : getAppointmentPrice(appointment);
  return (
    <>
      {Modal}
      <div
        className='gx-d-flex gx-justify-content-between gx-w-100 common-appointment-by-day-single'
        onClick={appointmentCardClick}>
        <div className='common-appointment-info'>
          <div className='common-appointment-info-main'>
            <div className='gx-font-weight-bold'>
              {appointmentStartTime} - {appointmentEndTime} ({appointmentDuration} hour
              {appointmentDuration > 1 ? 's' : ''})
            </div>
            <div className='description'>
              {user.role === RoleEnum.SIGNATORY ? 'Signatory Appointment' : 'Notary Appointment'}
            </div>
            {(isAppointmentAccepted || isSignatoryAppointmentAccepted) && (
              <ContactNLabelButtons
                shippingLabelLoading={generateShippingLabelLoading}
                containerClassName='contact-label-button desktop-only'
                contactClick={contactClick}
                shippingLabelClick={shippingLabelClick}
                unreadMessageCount={unreadMessageCount}
                appointment={appointment}
              />
            )}
            {getNotaryButtonAction(appointment, assignNotaryClick, isSignatoryCreateAppointment)}
          </div>
          <div className='common-appointment-info-extra'>
            <div>
              <span className='gx-font-weight-medium'>Distance:</span>
              <span> {metersToMiles(appointment.distance || 0).toFixed(1)} miles</span>
            </div>
            <div>
              <span className='gx-font-weight-medium'>Payment:</span>
              <span> {formatCurrency(appointmentPrice.notaryPrice)}</span>
            </div>
            {isAppointmentAccepted && (
              <ContactNLabelButtons
                shippingLabelLoading={generateShippingLabelLoading}
                containerClassName='contact-label-button mobile-only'
                contactClick={contactClick}
                shippingLabelClick={shippingLabelClick}
                unreadMessageCount={unreadMessageCount}
                appointment={appointment}
              />
            )}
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
      </div>
    </>
  );
};

export default FutureAppointment;
