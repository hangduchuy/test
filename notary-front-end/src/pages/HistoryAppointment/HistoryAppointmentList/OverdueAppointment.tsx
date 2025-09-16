import ContactNLabelButtons from 'components/AppointmentCommon/ContactNLabelButtons';
import { useCommonActionButtonsForAppointments } from 'components/AppointmentCommon/useCommonActionButtonsForAppointments';
import DefaultModal from 'components/common/DefaultModal';
import NegotiationHistory from 'components/NegotiationHistory';
import UserRatingViewModal from 'components/User/UserRating/components/modal/UserRatingViewModal';
import RatingRow from 'components/User/UserRating/components/RatingRow';
import { processingAppointmentStatuses } from 'constants/appointment';
import { FORMAT_TIME } from 'constants/days';
import deviceSizes from 'constants/deviceSizes';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import useWindowSize from 'hooks/useWindowSize';
import moment from 'moment';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AppointmentStatus } from 'services/graphql/_generated_/hooks-types';
import { AssignmentStatus } from 'types/appointmentAssignments';
import type { INotaryAppointmentType } from 'types/appointments';
import type { IUser } from 'types/user';
import { RoleEnum } from 'types/user';
import { RatingModalEnum } from 'types/userRating';
import { formatCurrency, getRatingForAppointmentClient, metersToMiles } from 'utils';
import { getAppointmentPrice, getNotaryPendingAssignmentPrice } from 'utils/appointment';

const OverdueAppointment: React.FC<INotaryAppointmentType> = ({
  appointment,
  transactionTypesData,
  refetchAppointmentData,
}) => {
  const [selectedClient, setSelectedClient] = useState<IUser>();
  const [modalType, setModalType] = useState<RatingModalEnum>();
  const mobileThreshold = deviceSizes.numbers.md;
  const { isMobile } = useWindowSize(mobileThreshold);
  const { t } = useTranslation();

  // const appointmentAddress = appointment.address;
  const currentUser = useCurrentLoggedInUser();
  const appointmentStartTime = moment(appointment.date).format(FORMAT_TIME).toString();
  const appointmentDuration = (appointment.duration || 0) / 3600;
  const appointmentEndTime = moment(appointment.date).add(appointmentDuration, 'h').format(FORMAT_TIME).toString();

  const {
    contactClick,
    shippingLabelClick,
    generateShippingLabelLoading,
    Modal,
    AppointmentActionButtons,
    appointmentCardClick,
    viewRatingClick,
  } = useCommonActionButtonsForAppointments({ refetch: refetchAppointmentData, appointment, transactionTypesData });

  const unreadMessageCount = appointment.chatRoom?.unreadMessagesCount;
  const assignee = appointment?.transaction?.assigners;

  const viewClientRating = (client: IUser) => {
    setModalType(RatingModalEnum.VIEW_INFORMATION);
    setSelectedClient(client);
  };
  const closeModal = () => {
    setModalType(undefined);
    setSelectedClient(undefined);
  };
  const isSignatoryAppointmentAccepted = appointment?.assignedSignatories?.some((sig) => sig.id === currentUser.id);
  const isSignatoryCreateAppointment = !!isSignatoryAppointmentAccepted && !!appointment.signatoryTransactionType;
  const isAppointmentCompleted = appointment.status === AppointmentStatus.COMPLETED;
  const isProcessingAppointment = appointment?.status && processingAppointmentStatuses.includes(appointment.status);
  const appointmentPrice = isProcessingAppointment
    ? getNotaryPendingAssignmentPrice(appointment)
    : getAppointmentPrice(appointment);
  const approvedAssignment = appointment?.assignments?.find(
    (assignment) => assignment.status === AssignmentStatus.APPROVED,
  );
  return (
    <>
      {Modal}
      {selectedClient && (
        <DefaultModal
          props={{
            width: isMobile ? 300 : 600,
            style: { maxWidth: '100%', padding: 0 },
            visible: modalType === RatingModalEnum.VIEW_INFORMATION,
            title: t('rating.viewInformation'),
            onCancel: closeModal,
          }}>
          <UserRatingViewModal ratedUser={selectedClient} />
        </DefaultModal>
      )}
      <div
        className='gx-d-flex gx-justify-content-between gx-w-100 common-appointment-by-day-single'
        onClick={appointmentCardClick}>
        <div
          className='common-appointment-info'
          style={{
            gridTemplateColumns: isAppointmentCompleted ? 'repeat(4, 1fr)' : 'repeat(3, 1fr)',
          }}>
          <div className='common-appointment-info-main lg:w-96'>
            <div className='gx-font-weight-bold'>
              {appointmentStartTime} - {appointmentEndTime} ({appointmentDuration} hour
              {appointmentDuration > 1 ? 's' : ''})
            </div>
            <div className='description'>
              {currentUser.role === RoleEnum.SIGNATORY ? 'Signatory Appointment' : 'Notary Appointment'}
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
              <span> {formatCurrency(appointmentPrice.notaryPrice)}</span>
            </div>
            <ContactNLabelButtons
              shippingLabelLoading={generateShippingLabelLoading}
              containerClassName='contact-label-button mobile-only'
              contactClick={contactClick}
              viewRatingClick={viewRatingClick}
              shippingLabelClick={shippingLabelClick}
              unreadMessageCount={unreadMessageCount}
              appointment={appointment}
            />
          </div>
          {isAppointmentCompleted && (
            <div className='notary-client-rating'>
              <p className='gx-font-weight-medium mobile:mt-2 mobile:mb-0 md:mb-2 md:mt-0'>Your Client Rating</p>
              <div className='lg:gx-align-items-center md:gx-align-items-left mobile:gx-align-items-left mobile:flex-col hover:text-primary-color cursor-pointer md:flex-col lg:flex lg:flex-row'>
                {assignee &&
                  assignee.length > 0 &&
                  assignee.map((assigner) => (
                    <RatingRow
                      className='gx-mr-2'
                      user={assigner}
                      key={assigner.id}
                      rating={getRatingForAppointmentClient(appointment.ratings, currentUser, assigner)}
                      viewUserRating={viewClientRating}
                    />
                  ))}
              </div>
            </div>
          )}
          <div className='appointment-info-action-buttons'>
            <AppointmentActionButtons />
          </div>
        </div>
      </div>
    </>
  );
};

export default React.memo(OverdueAppointment);
