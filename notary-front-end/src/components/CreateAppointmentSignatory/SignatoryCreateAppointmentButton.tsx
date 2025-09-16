import { Button } from 'antd';
import { AddIconStyled, InviteButtonContainerStyled } from 'components/styled';
import React from 'react';
import type { GeneralFunction } from 'types/common';

const SignatoryCreateAppointmentButton: React.FC<{ onAddAppointmentButtonClick: GeneralFunction }> = ({
  onAddAppointmentButtonClick,
}) => (
  <Button className='gx-pulse-effect gx-m-0' type='primary' onClick={onAddAppointmentButtonClick}>
    <InviteButtonContainerStyled>
      <AddIconStyled> + </AddIconStyled>
      <span>Appointment</span>
    </InviteButtonContainerStyled>
  </Button>
);

export default React.memo(SignatoryCreateAppointmentButton);
