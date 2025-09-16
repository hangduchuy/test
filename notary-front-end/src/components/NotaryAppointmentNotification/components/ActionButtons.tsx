import { useMutation } from '@apollo/client';
import NotaryRejectModal from 'components/AppointmentsTabs/NotaryRejectModal';
import ButtonWithSpinner from 'components/common/ButtonWithSpinner';
import DefaultModal from 'components/common/DefaultModal';
import { ERRORS } from 'constants/notify';
import React from 'react';
import { CREATE_NEGOTIATION } from 'services/graphql/mutations/negotiation';
import { GET_NEGOTIATIONS_IN_NOTARY_ASSIGNMENTS } from 'services/graphql/queries/negotiation.query';
import { NotaryAppointmentModalEnum } from 'types/appointments';
import type { GeneralFunction } from 'types/common';
import { OrderEnum } from 'types/common';
import { NegotiationStatus } from 'types/negotiation';
import { defaultNotification } from 'utils';

import type { INotaryAppointments } from '../types';

const ActionButtons: React.FC<{
  closeModal?: GeneralFunction;
  refetch?: GeneralFunction;
  notaryAppointment: INotaryAppointments;
}> = ({ closeModal, refetch, notaryAppointment }) => {
  const [modalType, setModalType] = React.useState('');
  const [createNegotiation] = useMutation(CREATE_NEGOTIATION);
  const mutateNegotiation = async ({
    status,
    message,
    desiredPrice,
  }: {
    status?: NegotiationStatus;
    message?: string;
    desiredPrice?: number;
  }) => {
    if (!notaryAppointment.assignmentId) return;
    try {
      await createNegotiation({
        variables: {
          doc: {
            assignment: notaryAppointment.assignmentId,
            status,
            desiredPrice,
            message,
          },
        },
        refetchQueries: [
          {
            query: GET_NEGOTIATIONS_IN_NOTARY_ASSIGNMENTS,
            variables: {
              assignmentId: notaryAppointment.assignmentId,
              order: {
                createdAt: OrderEnum.DESC,
              },
              pagination: {
                page: 1,
              },
            },
          },
        ],
      });
      refetch?.();
      closeModal?.();
      const notification =
        status === NegotiationStatus.REJECTED ? 'Decline appointment successfully' : 'Request to partner successfully';
      defaultNotification({ success: notification });
    } catch (err) {
      console.log('🚀 ~ ', err);
      defaultNotification({ failure: ERRORS.DEFAULT_MUTATION_ERROR });
    }
  };
  const onRejectAppointment = () => {
    setModalType(NotaryAppointmentModalEnum.ASSIGN_APPOINTMENT_REJECT);
  };

  const acceptAppointmentClick = () => {
    mutateNegotiation({
      status: NegotiationStatus.ACCEPTED,
    });
  };

  const rejectAppointmentClick = (message?: string) => {
    mutateNegotiation({
      message,
      status: NegotiationStatus.REJECTED,
    });
  };

  const handleNegotiateAppointment = (price?: number, message?: string) => {
    if (!price) {
      return;
    }
    mutateNegotiation({
      desiredPrice: price,
      message,
    });
  };
  return (
    <div className='gx-d-flex appointment-button-container'>
      <DefaultModal
        props={{
          visible: !!(modalType === NotaryAppointmentModalEnum.ASSIGN_APPOINTMENT_REJECT),
          title: 'Reject Appointment',
          onCancel: () => {
            setModalType('');
          },
          destroyOnClose: true,
          wrapClassName: 'reject-modal-wrapper',
          width: 570,
        }}>
        <NotaryRejectModal
          closeHandler={() => {
            setModalType('');
          }}
          rejectAppointmentClick={(reason) => {
            rejectAppointmentClick(reason);
          }}
          negotiateAppointmentClick={handleNegotiateAppointment}
        />
      </DefaultModal>
      <div className='reject-button gx-w-50'>
        <ButtonWithSpinner
          onClick={onRejectAppointment}
          buttonType='default'
          color='white'
          rounded={false}
          bgColor='#EC4749'
          border='none'
          width='100%'>
          Reject Appointment
        </ButtonWithSpinner>
      </div>
      <div className='accept-button gx-w-50'>
        <ButtonWithSpinner
          onClick={() => {
            acceptAppointmentClick();
          }}
          buttonType='default'
          color='white'
          rounded={false}
          bgColor='#11A278'
          border='none'
          width='100%'>
          Accept Appointment
        </ButtonWithSpinner>
      </div>
    </div>
  );
};

export default ActionButtons;
