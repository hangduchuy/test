import { Button } from 'antd';
import type { ButtonProps } from 'antd/lib/button';
import React from 'react';
import { styled } from 'twin.macro';

import ButtonWithSpinner from '../ButtonWithSpinner';
import type { ButtonWithSpinnerType } from '../ButtonWithSpinner/types';

export const ActionButtonStyled = styled(ButtonWithSpinner)`
  min-width: 80px;
  font-weight: 600;
  &:hover,
  &:focus {
    opacity: 0.8;
  }
`;

const CancelButtonStyled = styled(Button)`
  background-color: #e0e0e0;
  border: none;
  &:hover,
  &:focus {
    opacity: 0.8;
    background-color: #e0e0e0;
    color: initial;
  }
  margin: 0;
`;

export const ConfirmButton: React.FC<ButtonWithSpinnerType> = ({ className, ...props }) => (
  <ActionButtonStyled width='auto' {...props} className={`${className || ''} confirm-button`} />
);

export const CancelButton: React.FC<ButtonProps> = ({ className, ...props }) => (
  <CancelButtonStyled
    type='default'
    {...props}
    className={`${className || ''} cancel-button !bg-title-subtext !text-white`}
  />
);

export const WarningButton: React.FC<ButtonWithSpinnerType> = (props) => (
  <ActionButtonStyled buttonType='text' color='red' className='gx-m-0' spinnerColor='lightgrey' {...props} />
);
