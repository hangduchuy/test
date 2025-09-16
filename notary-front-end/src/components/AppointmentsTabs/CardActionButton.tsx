/* eslint-disable no-nested-ternary */
/* eslint-disable no-case-declarations */
import { WarningOutlined } from '@ant-design/icons';
import { Badge, Col, Row, Tooltip } from 'antd';
import Avatar from 'antd/lib/avatar/avatar';
import NegotiationPopover from 'components/NegotiationPopover';
import RateButton from 'components/RateButton';
import { TextOnlyButtonStyled } from 'components/Transaction/styled';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import moment from 'moment';
import React, { useMemo } from 'react';
import { AppointmentStatus } from 'services/graphql/_generated_/hooks-types';
import { AssignmentStatus } from 'types/appointmentAssignments';
import type { IAppointmentCardActionButtons } from 'types/appointments';
import { DocumentStatus } from 'types/appointments';
import { NegotiationStatus } from 'types/negotiation';
import { RoleEnum } from 'types/user';
import { getCurrentAssignment, getDefaultAvatarUrl, getFullName, getStatusColor } from 'utils';

import CardActionButtonContainer from './CardActionButtonContainer';
import { NotaryNameStyled } from './styled';

const CardActionButton: React.FC<IAppointmentCardActionButtons> = ({
  appointment,
  assignNotaryClick,
  acceptAppointmentClick,
  rejectAppointmentClick,
  completeAppointmentClick,
  cancelAppointmentClick,
  markAppointmentMailedClick,
  markAppointmentUploadedClick,
  uploadDocumentClick,
  votePartner,
  viewInformation,
  refetch,
}) => {
  const currentUser = useCurrentLoggedInUser();
  const acceptedNotary = appointment.notary;
  const requireScanDoc = appointment.transaction?.requiredScanDoc;
  const { documentStatus, status } = appointment;
  const appointmentEndTime = appointment.date;
  const isAppointmentPast = moment(appointmentEndTime).isBefore(Date.now());
  const appointmentAssignments = appointment.assignments;
  const isNotaryRequested = appointmentAssignments && appointmentAssignments.length > 0;
  const isValidToUploadNewDocument =
    documentStatus === DocumentStatus.NONE || documentStatus === DocumentStatus.UPLOADED;
  const isValidToUploadDocument = isValidToUploadNewDocument || documentStatus === DocumentStatus.REJECTED;
  const isVoted = appointment?.ratings?.some((userRating) => userRating?.raterUser?.id === currentUser?.id);
  const isValidToRate =
    appointment.status === AppointmentStatus.COMPLETED && currentUser?.role === RoleEnum.SIGNATORY && !isVoted;
  const hasUploadedDocuments = appointment.uploadedFiles && appointment.uploadedFiles?.length > 0;

  const ActionButton = useMemo(() => {
    if (isAppointmentPast && status === AppointmentStatus.COMPLETED && documentStatus === DocumentStatus.MAILED) {
      return (
        <CardActionButtonContainer single color='#fa8c15'>
          Documents Mailed
        </CardActionButtonContainer>
      );
    }
    if (appointment && status === AppointmentStatus.CANCELLED) {
      return (
        <CardActionButtonContainer single color={getStatusColor(appointment.status)}>
          Cancelled
        </CardActionButtonContainer>
      );
    }

    switch (currentUser?.role) {
      case RoleEnum.ADMIN:
        return (
          <div className='flex items-center'>
            {!!acceptedNotary && (
              <>
                <Row align='middle' justify='end' className='gx-m-0 gx-flex-nowrap'>
                  <Col style={{ width: 32 }}>
                    <Avatar
                      src={
                        acceptedNotary.avatar?.thumbnailPipeFrom ||
                        getDefaultAvatarUrl(`${acceptedNotary.firstName} ${acceptedNotary.lastName}`)
                      }
                    />
                  </Col>
                  <Col>
                    <NotaryNameStyled $color='black' className='gx-m-0 gx-pl-1 gx-font-weight-medium '>
                      {acceptedNotary.firstName} {acceptedNotary.lastName}
                    </NotaryNameStyled>
                  </Col>
                </Row>
                {!isAppointmentPast && (
                  <div className='gx-pl-2'>
                    <TextOnlyButtonStyled
                      onClick={(e) => {
                        e.stopPropagation();
                        assignNotaryClick?.(appointment);
                      }}>
                      Change
                    </TextOnlyButtonStyled>
                  </div>
                )}
              </>
            )}
            {isNotaryRequested && !acceptedNotary && (
              <div className='flex'>
                <CardActionButtonContainer color='#fa8c15'>Requested</CardActionButtonContainer>
                <CardActionButtonContainer
                  className='gx-p-0 gx-pl-2'
                  onClick={(e) => {
                    e.stopPropagation();
                    assignNotaryClick?.(appointment);
                  }}
                  color='#038fde'>
                  Detail
                </CardActionButtonContainer>
              </div>
            )}
            {!isNotaryRequested && !acceptedNotary && (
              <CardActionButtonContainer
                single
                color='#038fde'
                onClick={(e) => {
                  e.stopPropagation();
                  assignNotaryClick?.(appointment);
                }}>
                Request Notary
              </CardActionButtonContainer>
            )}
          </div>
        );

      case RoleEnum.NOTARY:
        const ownedAssignment = getCurrentAssignment(appointmentAssignments, currentUser);
        const assignmentStatus = ownedAssignment?.status;
        const latestNegotiation = ownedAssignment?.latestNegotiation;
        const isClientSideRoles = [RoleEnum.CLIENT, RoleEnum.ADMIN, RoleEnum.SIGNATORY];
        const isClientNegotiation = latestNegotiation && isClientSideRoles.includes(latestNegotiation.user.role);
        const isNotaryAcceptedNegotiation = latestNegotiation?.status === NegotiationStatus.ACCEPTED;
        return (
          <div
            onClick={(e) => {
              e.stopPropagation();
            }}>
            {assignmentStatus === AssignmentStatus.PENDING &&
              (!isAppointmentPast ? (
                <div className='flex'>
                  <CardActionButtonContainer
                    onClick={(e) => {
                      e.stopPropagation();
                      acceptAppointmentClick?.(ownedAssignment);
                    }}
                    color='#038fde'>
                    Accept
                  </CardActionButtonContainer>
                  <CardActionButtonContainer
                    onClick={(e) => {
                      e.stopPropagation();
                      rejectAppointmentClick?.();
                    }}
                    color='#FF0000'>
                    Reject
                  </CardActionButtonContainer>
                </div>
              ) : (
                <CardActionButtonContainer single color='FF0000'>
                  Overdue
                </CardActionButtonContainer>
              ))}
            {assignmentStatus === AssignmentStatus.NEGOTIATING &&
              (isClientNegotiation ? (
                ownedAssignment && (
                  <NegotiationPopover
                    assignmentId={ownedAssignment?.id}
                    negotiation={latestNegotiation}
                    refetch={refetch}
                  />
                )
              ) : (
                <div className='flex w-full md:flex-col'>
                  <CardActionButtonContainer single color='FF0000'>
                    <div
                      className='font-semibold'
                      style={{
                        color: '#fa8c15',
                      }}>
                      {isNotaryAcceptedNegotiation
                        ? "Waiting for client's acceptance"
                        : 'Waiting for client review the deal'}
                    </div>
                  </CardActionButtonContainer>
                </div>
              ))}
            {assignmentStatus === AssignmentStatus.APPROVED &&
              status !== AppointmentStatus.COMPLETED &&
              (isAppointmentPast ? (
                isValidToUploadDocument && requireScanDoc ? (
                  <>
                    {isValidToUploadNewDocument && (
                      <div className='flex w-full gap-2 md:flex-col'>
                        <CardActionButtonContainer
                          className='upload-returned-document-btn'
                          onClick={(e) => {
                            e.stopPropagation();
                            uploadDocumentClick?.();
                          }}>
                          <Badge count={appointment?.uploadedFiles?.length || 0} showZero size='small'>
                            <span className='pr-2 !text-[#1E73BE] hover:opacity-70'>Upload Documents</span>
                          </Badge>
                        </CardActionButtonContainer>
                        {hasUploadedDocuments ? (
                          <CardActionButtonContainer
                            className='mark-as-scanned-documents-btn md:mt-2'
                            onClick={(e) => {
                              e.stopPropagation();
                              markAppointmentUploadedClick?.();
                            }}>
                            Mark As Documents Scanned
                          </CardActionButtonContainer>
                        ) : (
                          <Tooltip title='Must upload documents first'>
                            <div className='mark-as-scanned-documents-btn text-secondary-color cursor-default px-4'>
                              <WarningOutlined /> Mark As Documents Scanned
                            </div>
                          </Tooltip>
                        )}
                      </div>
                    )}
                    {documentStatus === DocumentStatus.REJECTED && (
                      <CardActionButtonContainer
                        single
                        onClick={(e) => {
                          e.stopPropagation();
                          uploadDocumentClick?.();
                        }}>
                        Upload a new document version
                      </CardActionButtonContainer>
                    )}
                  </>
                ) : (
                  <>
                    {(documentStatus === DocumentStatus.ACCEPTED || !requireScanDoc) && (
                      <CardActionButtonContainer
                        single
                        onClick={(e) => {
                          e.stopPropagation();
                          completeAppointmentClick?.();
                        }}
                        color='#1E73BE'>
                        Mark as Completed
                      </CardActionButtonContainer>
                    )}
                  </>
                )
              ) : (
                !!cancelAppointmentClick && (
                  <CardActionButtonContainer
                    single
                    className='md:mt-2'
                    onClick={(e) => {
                      e.stopPropagation();
                      cancelAppointmentClick(ownedAssignment);
                    }}
                    color='#FF0000'>
                    Cancel Appointment
                  </CardActionButtonContainer>
                )
              ))}
            {status === AppointmentStatus.COMPLETED && (
              <div className='flex w-full md:flex-col'>
                <CardActionButtonContainer
                  className='md:mt-2'
                  onClick={(e) => {
                    e.stopPropagation();
                    markAppointmentMailedClick?.();
                  }}>
                  Mark As Documents Mailed
                </CardActionButtonContainer>
              </div>
            )}
          </div>
        );

      case RoleEnum.CLIENT:
      case RoleEnum.SIGNATORY:
        return (
          <>
            {!!acceptedNotary && (
              <Col className='gx-pl-0'>
                <Row
                  align='middle'
                  justify='end'
                  className='gx-m-0'
                  style={{
                    flexWrap: 'nowrap',
                  }}>
                  <Col style={{ width: 32 }}>
                    <Avatar
                      src={
                        acceptedNotary.avatar?.thumbnailPipeFrom ||
                        getDefaultAvatarUrl(`${acceptedNotary.firstName} ${acceptedNotary.lastName}`)
                      }
                    />
                  </Col>
                  <Col style={{ minWidth: 120 }}>
                    <NotaryNameStyled
                      $color='black'
                      className='gx-m-0 gx-pl-1 gx-font-weight-medium hover:text-primary-color hover:opacity-80'
                      onClick={(e) => {
                        e.stopPropagation();
                        viewInformation?.();
                      }}>
                      {getFullName(acceptedNotary)}
                    </NotaryNameStyled>
                  </Col>
                  <Col>
                    {isValidToRate && (
                      <RateButton
                        onClick={(e) => {
                          e.stopPropagation();
                          votePartner?.();
                        }}
                      />
                    )}
                  </Col>
                </Row>
              </Col>
            )}
            {!acceptedNotary &&
              (isNotaryRequested ? (
                <CardActionButtonContainer single>Waiting for Notary Approval</CardActionButtonContainer>
              ) : (
                <CardActionButtonContainer single color='#fa8c15'>
                  Awaiting Notary Assignment
                </CardActionButtonContainer>
              ))}
          </>
        );

      default:
        return <></>;
    }
  }, [appointment, currentUser]);

  return <div className='flex items-center md:items-start'>{ActionButton}</div>;
};

export default React.memo(CardActionButton);
