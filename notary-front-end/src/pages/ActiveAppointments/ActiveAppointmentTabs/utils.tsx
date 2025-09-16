import { SyncOutlined } from '@ant-design/icons';
import { Col, Row } from 'antd';
import ButtonWithSpinner from 'components/common/ButtonWithSpinner';
import { TextOnlyStyled } from 'components/styled';
import { TextOnlyButtonStyled } from 'components/Transaction/styled';
import UserShortDisplay from 'components/UserInfo/UserShortDisplay';
import React from 'react';
import { AppointmentStatus } from 'services/graphql/_generated_/hooks-types';
import type { IAppointment } from 'types/appointments';
import { AutoAssignStatus } from 'types/appointments';
import type { GeneralFunction } from 'types/common';

export const getNotaryButtonAction = (
  appointment: IAppointment,
  assignNotaryClick: GeneralFunction,
  isSignatoryAppointmentAccepted: boolean,
) => {
  if (!isSignatoryAppointmentAccepted) return <></>;
  const isAppointmentRequested = appointment.status === AppointmentStatus.REQUESTED;
  const isAppointmentCompleted = appointment.status === AppointmentStatus.COMPLETED;
  const isAppointmentOpen = appointment.status === AppointmentStatus.OPEN;
  const { autoAssignStatus } = appointment;
  const { notary } = appointment;
  return (
    <>
      {!isAppointmentCompleted && isSignatoryAppointmentAccepted && appointment.signatoryTransactionType && (
        <div className='contact-label-button items-center gap-1'>
          <div className='appointment-info-notary'>Notary</div>
          {notary && (
            <Col className='gx-flex-row gx-align-items-center'>
              <UserShortDisplay user={notary} appointmentData={appointment} />
              {assignNotaryClick && !isAppointmentCompleted && (
                <ButtonWithSpinner
                  color='#038fde'
                  onClick={(e) => {
                    e.stopPropagation();
                    assignNotaryClick();
                  }}
                  buttonType='text'>
                  <SyncOutlined className='text-lg' />
                  Change
                </ButtonWithSpinner>
              )}
            </Col>
          )}
        </div>
      )}
      {!notary && !isAppointmentCompleted && (
        <>
          {autoAssignStatus !== AutoAssignStatus.NONE && isAppointmentOpen ? (
            <>
              <Col className='gx-pl-0 gx-mr-2'>
                <ButtonWithSpinner
                  spinnerColor='#FA8C15'
                  isLoading
                  buttonType='text'
                  style={{
                    width: 'unset',
                    padding: 0,
                    margin: 0,
                    marginRight: '5px',
                  }}
                />
                <span style={{ color: '#FA8C15' }}>Requesting</span>
                {assignNotaryClick && (
                  <TextOnlyButtonStyled
                    className='ml-1'
                    onClick={(e) => {
                      e.stopPropagation();
                      assignNotaryClick();
                    }}>
                    Detail
                  </TextOnlyButtonStyled>
                )}
              </Col>
            </>
          ) : (
            <Row className='gx-pl-3'>
              {isAppointmentRequested && (
                <Col className='gx-pl-0 gx-mr-2'>
                  <TextOnlyStyled $color='#F7CB73'>Requested</TextOnlyStyled>
                </Col>
              )}
              <Col className='gx-p-0'>
                {assignNotaryClick && (
                  <TextOnlyButtonStyled
                    onClick={(e) => {
                      e.stopPropagation();
                      assignNotaryClick();
                    }}>
                    {isAppointmentRequested ? 'Detail' : '+ Notary'}
                  </TextOnlyButtonStyled>
                )}
              </Col>
            </Row>
          )}
        </>
      )}
    </>
  );
};
