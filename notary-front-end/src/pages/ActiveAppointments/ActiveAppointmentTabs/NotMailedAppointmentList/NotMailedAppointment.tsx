import ContactNLabelButtons from 'components/AppointmentCommon/ContactNLabelButtons';
import { useCommonActionButtonsForAppointments } from 'components/AppointmentCommon/useCommonActionButtonsForAppointments';
import NegotiationHistory from 'components/NegotiationHistory';
import { processingAppointmentStatuses } from 'constants/appointment';
import { FORMAT_TIME } from 'constants/days';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import moment from 'moment';
import React from 'react';
import { AppointmentStatus } from 'services/graphql/_generated_/hooks-types';
import { AssignmentStatus } from 'types/appointmentAssignments';
import type { INotaryAppointmentType } from 'types/appointments';
import { RoleEnum } from 'types/user';
import { formatCurrency, metersToMiles } from 'utils';
import { getAppointmentPrice, getNotaryPendingAssignmentPrice } from 'utils/appointment';

const NotMailedAppointment: React.FC<INotaryAppointmentType> = ({
  appointment,
  transactionTypesData,
  refetchAppointmentData,
}) => {
  // const appointmentAddress = appointment.address;
  const appointmentStartTime = moment(appointment.date).format(FORMAT_TIME).toString();
  const appointmentDuration = (appointment.duration || 0) / 3600;
  const appointmentEndTime = moment(appointment.date).add(appointmentDuration, 'h').format(FORMAT_TIME).toString();

  const {
    contactClick,
    shippingLabelClick,
    viewRatingClick,
    generateShippingLabelLoading,
    Modal,
    AppointmentActionButtons,
    appointmentCardClick,
  } = useCommonActionButtonsForAppointments({ refetch: refetchAppointmentData, appointment, transactionTypesData });
  const user = useCurrentLoggedInUser();
  const unreadMessageCount = appointment.chatRoom?.unreadMessagesCount;
  const isProcessingAppointment = appointment?.status && processingAppointmentStatuses.includes(appointment.status);
  const appointmentPrice = isProcessingAppointment
    ? getNotaryPendingAssignmentPrice(appointment)
    : getAppointmentPrice(appointment);

  const isSignatoryAppointmentAccepted = appointment.assignedSignatories?.some((signatory) => signatory.id === user.id);

  const isSignatoryCreateAppointment = !!isSignatoryAppointmentAccepted && !!appointment.signatoryTransactionType;
  const approvedAssignment = appointment.assignments?.find(
    (assignment) => assignment.status === AssignmentStatus.APPROVED,
  );
  const isAppointmentCompleted = appointment.status === AppointmentStatus.COMPLETED;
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
            <div className='flex items-center'>
              <ContactNLabelButtons
                shippingLabelLoading={generateShippingLabelLoading}
                containerClassName='contact-label-button desktop-only'
                contactClick={contactClick}
                viewRatingClick={viewRatingClick}
                shippingLabelClick={shippingLabelClick}
                unreadMessageCount={unreadMessageCount}
                appointment={appointment}
              />
              {isSignatoryCreateAppointment && isAppointmentCompleted && (
                <div className='text-primary-color ml-2 opacity-70 hover:opacity-100'>
                  <NegotiationHistory
                    assignmentId={approvedAssignment?.id}
                    textIcon='Negotiations'
                    iconClassName='text-sm'
                    popoverPlacement='top'
                  />
                </div>
              )}
            </div>
          </div>
          <div className='common-appointment-info-extra'>
            <div>
              <span className='gx-font-weight-medium'>Distance:</span>
              <span> {metersToMiles(appointment?.distance || 0).toFixed(1)} miles</span>
            </div>
            <div>
              <span className='gx-font-weight-medium'>Payment:</span>
              <span>{formatCurrency(appointmentPrice.notaryPrice)}</span>
            </div>
            <ContactNLabelButtons
              shippingLabelLoading={generateShippingLabelLoading}
              viewRatingClick={viewRatingClick}
              containerClassName='contact-label-button mobile-only'
              contactClick={contactClick}
              shippingLabelClick={shippingLabelClick}
              unreadMessageCount={unreadMessageCount}
              appointment={appointment}
            />
          </div>
          <div className='appointment-info-action-buttons'>
            <AppointmentActionButtons />
          </div>
        </div>
      </div>
    </>
  );
};

export default React.memo(NotMailedAppointment);
