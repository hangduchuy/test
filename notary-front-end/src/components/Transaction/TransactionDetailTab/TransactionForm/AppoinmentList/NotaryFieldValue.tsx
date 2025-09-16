import { SyncOutlined } from '@ant-design/icons';
import { Col, Row } from 'antd';
import ButtonWithSpinner from 'components/common/ButtonWithSpinner';
import RateButton from 'components/RateButton';
import { TextOnlyStyled } from 'components/styled';
import { TextOnlyButtonStyled } from 'components/Transaction/styled';
import UserShortDisplay from 'components/UserInfo/UserShortDisplay';
import React from 'react';
import type { IAppointment } from 'types/appointments';
import { AutoAssignStatus } from 'types/appointments';
import type { IUser } from 'types/user';

type NotaryFieldValueProps = {
  appointmentData: IAppointment;
  notary: IUser | undefined;
  isAppointmentRequested: boolean;
  isAppointmentCompleted: boolean;
  isValidToVote: boolean | undefined;
  onAddNotaryClick: ((appointmentData: IAppointment) => void) | undefined;
  onVoteClick: ((appointmentData: IAppointment) => void) | undefined;
  onViewNotaryInformationClick: ((appointmentData: IAppointment) => void) | undefined;
};

const NotaryFieldValue: React.FC<NotaryFieldValueProps> = ({
  appointmentData,
  isAppointmentRequested,
  isAppointmentCompleted,
  isValidToVote,
  notary,
  onAddNotaryClick,
  onViewNotaryInformationClick,
  onVoteClick,
}) => (
  <Row className='gx-m-0 items-center'>
    {notary && (
      <Col className='gx-flex-row gx-align-items-center'>
        <UserShortDisplay
          user={notary}
          appointmentData={appointmentData}
          onViewNotaryInformationClick={onViewNotaryInformationClick}
          hasFavorite
        />
        {isValidToVote && onVoteClick && <RateButton onVoteClick={onVoteClick} appointment={appointmentData} />}
        {onAddNotaryClick && !isAppointmentCompleted && (
          <ButtonWithSpinner
            color='#038fde'
            onClick={() => {
              onAddNotaryClick(appointmentData);
            }}
            buttonType='text'>
            <SyncOutlined className='text-lg' />
            Change
          </ButtonWithSpinner>
        )}
      </Col>
    )}
    {!notary && !isAppointmentCompleted && (
      <>
        {appointmentData.autoAssignStatus === AutoAssignStatus.RUNNING ? (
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
              <span
                style={{
                  color: '#FA8C15',
                }}>
                Requesting
              </span>
            </Col>
            <Col className='gx-p-0'>
              {onAddNotaryClick && (
                <TextOnlyButtonStyled
                  onClick={() => {
                    onAddNotaryClick(appointmentData);
                  }}>
                  Detail
                </TextOnlyButtonStyled>
              )}
            </Col>
          </>
        ) : (
          <>
            {isAppointmentRequested && (
              <Col className='gx-pl-0 gx-mr-2'>
                <TextOnlyStyled $color='#F7CB73'>Requested</TextOnlyStyled>
              </Col>
            )}
            <Col className='gx-p-0'>
              {onAddNotaryClick && (
                <TextOnlyButtonStyled
                  onClick={() => {
                    onAddNotaryClick(appointmentData);
                  }}>
                  {isAppointmentRequested ? 'Detail' : '+ Notary'}
                </TextOnlyButtonStyled>
              )}
            </Col>
          </>
        )}
      </>
    )}
  </Row>
);

export default NotaryFieldValue;
