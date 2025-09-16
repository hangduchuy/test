import { useMutation } from '@apollo/client';
import { Col, Popover, Row } from 'antd';
import ButtonWithSpinner from 'components/common/ButtonWithSpinner';
import NegotiationPopover from 'components/NegotiationPopover';
import { TextOnlyStyled } from 'components/styled';
import React from 'react';
import { AppointmentStatus } from 'services/graphql/_generated_/hooks-types';
import { CREATE_APPOINTMENT_ASSIGNMENT } from 'services/graphql/mutations/appointmentAssignments';
import { CREATE_NEGOTIATION } from 'services/graphql/mutations/negotiation';
import { GET_NEGOTIATIONS_IN_NOTARY_ASSIGNMENTS } from 'services/graphql/queries/negotiation.query';
import { AssignmentStatus } from 'types/appointmentAssignments';
import type { IAppointment, IAppointmentState } from 'types/appointments';
import { OrderEnum } from 'types/common';
import type { Negotiation } from 'types/negotiation';
import { NegotiationStatus } from 'types/negotiation';
import { RoleEnum } from 'types/user';
import { getAppointmentPrice } from 'utils/appointment';

import { ActionButtonContainerStyled } from './styled';

const NotaryTableActionButton: React.FC<{
  notaryId: string;
  status: AssignmentStatus;
  assignmentId: string;
  negotiation?: Negotiation;
  isRequestProcessing: boolean;
  selectedAppointment?: IAppointmentState;
  changeRequestLoadingStatus: (notaryId: string, value: boolean) => void;
  mutationComplete: (error?: unknown, disableSuccessfulNotification?: boolean) => void;
}> = ({
  notaryId,
  status,
  assignmentId,
  negotiation,
  isRequestProcessing,
  selectedAppointment,
  changeRequestLoadingStatus,
  mutationComplete,
}) => {
  const [createAssignment] = useMutation(CREATE_APPOINTMENT_ASSIGNMENT);
  const [createNegotiation] = useMutation(CREATE_NEGOTIATION);

  const onRequestNotary = async (requestNotaryId: string) => {
    changeRequestLoadingStatus(notaryId, true);
    try {
      await createAssignment({
        variables: {
          doc: {
            status: AssignmentStatus.PENDING,
            notary: requestNotaryId,
            appointment: selectedAppointment?.id || '',
          },
        },
        refetchQueries: ({ data }) => {
          return [
            {
              query: GET_NEGOTIATIONS_IN_NOTARY_ASSIGNMENTS,
              variables: {
                assignmentId: data.createAssignmentEntity?.id,
                order: {
                  createdAt: OrderEnum.DESC,
                },
                pagination: {
                  page: 1,
                },
              },
            },
          ];
        },
      });
      mutationComplete();
    } catch (err) {
      mutationComplete(err);
    } finally {
      changeRequestLoadingStatus(notaryId, false);
    }
  };

  const onCancelNotary = async (requestAssignmentId: string, requestNotaryId: string) => {
    changeRequestLoadingStatus(requestNotaryId, true);
    try {
      await createNegotiation({
        variables: {
          doc: {
            assignment: requestAssignmentId,
            status: NegotiationStatus.REJECTED,
          },
        },
        refetchQueries: [
          {
            query: GET_NEGOTIATIONS_IN_NOTARY_ASSIGNMENTS,
            variables: {
              assignmentId: requestAssignmentId,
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
      mutationComplete();
    } catch (err) {
      mutationComplete(err);
    } finally {
      changeRequestLoadingStatus(notaryId, false);
    }
  };

  const isNotaryNegotiation = negotiation?.user.role === RoleEnum.NOTARY;
  const isAcceptedNegotiation = negotiation?.status === NegotiationStatus.ACCEPTED;
  const isCompletedAppointment = selectedAppointment?.status === AppointmentStatus.COMPLETED;
  const isApprovedAssignment = status === AssignmentStatus.APPROVED;
  let content: JSX.Element = <></>;
  switch (status) {
    case AssignmentStatus.PENDING:
      content = (
        <Row className='gx-m-0' align='middle'>
          <Col className='gx-p-0' span={12}>
            <TextOnlyStyled className='gx-m-0 gx-text-center' $color='#F7CB73'>
              Requested
            </TextOnlyStyled>
          </Col>
          <Col className='gx-pr-0 gx-pl-1' span={12}>
            <ButtonWithSpinner
              buttonType='text'
              width='100%'
              color='red'
              isLoading={isRequestProcessing}
              spinnerColor='#038fde'
              onClick={async () => {
                onCancelNotary(assignmentId, notaryId);
                // onCancelRequestNotaryClick(notaryId);
              }}>
              Cancel
            </ButtonWithSpinner>
          </Col>
        </Row>
      );
      break;

    case AssignmentStatus.NEGOTIATING: {
      if (isNotaryNegotiation) {
        content = (
          <Row className='gx-m-0 justify-center' align='middle'>
            <Col className='gx-p-0' span={12}>
              <NegotiationPopover negotiation={negotiation} assignmentId={assignmentId} refetch={mutationComplete} />
            </Col>
          </Row>
        );
      } else {
        content = (
          <TextOnlyStyled className='gx-m-0 gx-text-center font-semibold' $color='#F7CB73'>
            {isAcceptedNegotiation ? "Waiting for notary's acceptance" : 'Waiting for notary negotiation'}
          </TextOnlyStyled>
        );
      }
      break;
    }
    case AssignmentStatus.APPROVED: {
      const appointmentPrice = selectedAppointment && getAppointmentPrice(selectedAppointment as IAppointment);
      const hasNegotiationPrice =
        appointmentPrice &&
        appointmentPrice.notaryPrice > 0 &&
        appointmentPrice.originNotaryPrice !== appointmentPrice.notaryPrice;

      content = (
        <Row className='gx-m-0' align='middle'>
          <Col className='gx-p-0  gx-text-center' span={12}>
            {hasNegotiationPrice ? (
              <Popover
                overlayClassName='gx-popover-horizantal'
                placement='left'
                overlayStyle={{ whiteSpace: 'pre-line', textAlign: 'justify' }}
                content={
                  <div className='flex w-full text-justify md:flex-col'>
                    <span className='mt-1 text-justify'>
                      After successfully negotiating, the price that you pay this notary changed
                      <span className='text-blue-500'>{` from $${appointmentPrice.originNotaryPrice} to $${appointmentPrice.notaryPrice}`}</span>
                    </span>
                  </div>
                }>
                <TextOnlyStyled className='gx-m-0' $color='#81D742'>
                  Accepted
                </TextOnlyStyled>
              </Popover>
            ) : (
              <TextOnlyStyled className='gx-m-0' $color='#81D742'>
                Accepted
              </TextOnlyStyled>
            )}
          </Col>
          <Col className='gx-pr-0 gx-pl-1' span={12}>
            <ButtonWithSpinner
              buttonType='text'
              width='100%'
              color='#038fde'
              spinnerColor='#038fde'
              isLoading={isRequestProcessing}
              onClick={() => {
                onCancelNotary(assignmentId, notaryId);
              }}>
              Cancel
            </ButtonWithSpinner>
          </Col>
        </Row>
      );
      break;
    }
    case AssignmentStatus.REJECTED:
      content = (
        <Row className='gx-m-0' align='middle'>
          <Col className='gx-p-0' span={12}>
            <TextOnlyStyled className='gx-m-0' $color='red'>
              Declined
            </TextOnlyStyled>
          </Col>
          <Col className='gx-pr-0 gx-pl-1' span={12}>
            <ButtonWithSpinner
              buttonType='text'
              width='100%'
              color='#038fde'
              spinnerColor='#038fde'
              isLoading={isRequestProcessing}
              onClick={() => {
                onRequestNotary(notaryId);
              }}>
              Request
            </ButtonWithSpinner>
          </Col>
        </Row>
      );
      break;

    default:
      content = (
        <Row className='gx-m-0' align='middle'>
          <Col className='gx-p-0 gx-flex-row gx-justify-content-center' span={24}>
            <ButtonWithSpinner
              className='gx-p-0'
              buttonType='text'
              width='100%'
              color='#038fde'
              spinnerColor='#038fde'
              isLoading={isRequestProcessing}
              onClick={async () => {
                onRequestNotary(notaryId);
              }}>
              Request
            </ButtonWithSpinner>
          </Col>
        </Row>
      );
  }
  return isCompletedAppointment ? (
    <>
      {isApprovedAssignment ? (
        <TextOnlyStyled className='gx-m-0' $color='#81D742'>
          Accepted
        </TextOnlyStyled>
      ) : (
        <div>--</div>
      )}
    </>
  ) : (
    <ActionButtonContainerStyled>{content}</ActionButtonContainerStyled>
  );
};

export default React.memo(NotaryTableActionButton);
