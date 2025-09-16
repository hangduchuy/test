import { Button } from 'antd';
import ButtonWithSpinner from 'components/common/ButtonWithSpinner';
import { styled } from 'twin.macro';

export const ButtonContainerStyled = styled.div`
  margin-top: 10px;
`;

export const CancelButtonStyled = styled(Button)`
  background-color: #e0e0e0;
  border: none;
  &:hover,
  &:focus {
    opacity: 0.8;
    background-color: #e0e0e0;
    color: initial;
  }
`;

export const ActionButtonStyled = styled(ButtonWithSpinner)`
  min-width: 100px;
  &:hover,
  &:focus {
    opacity: 0.8;
  }
`;
