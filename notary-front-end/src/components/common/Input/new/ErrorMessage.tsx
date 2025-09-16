import React from 'react';
import { useFormContext } from 'react-hook-form';

import { ErrorContainerStyled } from './styled';

const ErrorMessage: React.FC<{ name: string }> = ({ name }) => {
  const formContext = useFormContext();

  const { isSubmitted } = formContext?.formState || false;
  const errorMessage = formContext?.formState.errors[name]?.message || '';
  const { isTouched } = formContext?.getFieldState(name) || false;

  return (isTouched || isSubmitted) && errorMessage ? (
    <div className='input-error' style={{ marginTop: -8, marginBottom: 12 }}>
      <ErrorContainerStyled>{errorMessage}</ErrorContainerStyled>
    </div>
  ) : null;
};

export default React.memo(ErrorMessage);
