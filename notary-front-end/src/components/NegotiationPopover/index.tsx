import { useMutation } from '@apollo/client';
import NegotiationModal from 'components/AppointmentsTabs/NegotiationModal';
import DefaultModal from 'components/common/DefaultModal';
import { ERRORS } from 'constants/notify';
import React, { useState } from 'react';
import { CREATE_NEGOTIATION } from 'services/graphql/mutations/negotiation';
import { GET_NEGOTIATIONS_IN_NOTARY_ASSIGNMENTS } from 'services/graphql/queries/negotiation.query';
import type { GeneralFunction } from 'types/common';
import { OrderEnum } from 'types/common';
import type { Negotiation } from 'types/negotiation';
import { NegotiationStatus } from 'types/negotiation';
import { defaultNotification } from 'utils';

import AcceptanceReviewPopover from './AcceptanceReviewPopover';
import NegotiationReviewPopover from './NegotiationReviewPopover';

const NegotiationPopover: React.FC<{
  negotiation: Negotiation;
  assignmentId: string;
  refetch?: GeneralFunction;
}> = ({ negotiation, assignmentId, refetch }) => {
  const [isOpenNegotiationModal, setIsOpenNegotiationModal] = useState<boolean>(false);

  const [createNegotiation, { loading: isLoading }] = useMutation(CREATE_NEGOTIATION);

  const handleCancelNegotiationModal = () => {
    setIsOpenNegotiationModal(false);
  };

  const mutateNegotiation = async (
    {
      message,
      desiredPrice,
      status,
    }: {
      status?: NegotiationStatus;
      desiredPrice?: number;
      message?: string;
    },
    callback?: GeneralFunction,
  ) => {
    try {
      await createNegotiation({
        variables: {
          doc: {
            assignment: assignmentId,
            desiredPrice,
            message,
            status,
          },
        },
        refetchQueries: [
          {
            query: GET_NEGOTIATIONS_IN_NOTARY_ASSIGNMENTS,
            variables: {
              assignmentId,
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
      callback?.();
    } catch (error) {
      defaultNotification({ failure: ERRORS.DEFAULT_MUTATION_ERROR });
    }
  };
  const handleNegotiate = async (price: number, message?: string) => {
    if (!price) {
      defaultNotification({ failure: 'Price is invalid' });
      return;
    }
    mutateNegotiation({ desiredPrice: price, message }, () => {
      setIsOpenNegotiationModal(false);
      refetch?.();
    });
  };

  const handleAcceptNegotiation = async () => {
    mutateNegotiation({ status: NegotiationStatus.ACCEPTED }, () => {
      refetch?.();
    });
  };

  const handleRejectNegotiation = async () => {
    mutateNegotiation({ status: NegotiationStatus.REJECTED }, () => {
      refetch?.();
    });
  };
  const isAcceptedNegotiation = negotiation?.status === NegotiationStatus.ACCEPTED;
  return (
    <>
      <DefaultModal
        props={{
          title: 'Appointment Negotiation',
          width: 578,
          style: { maxWidth: '100%', padding: 0 },
          visible: isOpenNegotiationModal,
          onCancel: handleCancelNegotiationModal,
        }}>
        <NegotiationModal handleCancel={handleCancelNegotiationModal} handleNegotiate={handleNegotiate} />
      </DefaultModal>
      {isAcceptedNegotiation ? (
        <AcceptanceReviewPopover
          negotiation={negotiation}
          isLoading={isLoading}
          handleRejectNegotiation={handleRejectNegotiation}
          handleAcceptNegotiation={handleAcceptNegotiation}
        />
      ) : (
        <NegotiationReviewPopover
          negotiation={negotiation}
          isLoading={isLoading}
          handleRejectNegotiation={handleRejectNegotiation}
          handleAcceptNegotiation={handleAcceptNegotiation}
          setIsOpenNegotiationModal={setIsOpenNegotiationModal}
        />
      )}
    </>
  );
};

export default React.memo(NegotiationPopover);
