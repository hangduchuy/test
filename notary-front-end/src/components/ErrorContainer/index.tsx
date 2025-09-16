import type { ReactNode } from 'react';
import React from 'react';

import { ApiErrorMessageContainerStyled, ErrorMessageTextStyled } from './styled';

const ErrorContainer: React.FC<{ children?: ReactNode; className?: string }> = ({ children, className }) => (
  <ApiErrorMessageContainerStyled className={className}>
    <ErrorMessageTextStyled>{children}</ErrorMessageTextStyled>
  </ApiErrorMessageContainerStyled>
);

export default ErrorContainer;
