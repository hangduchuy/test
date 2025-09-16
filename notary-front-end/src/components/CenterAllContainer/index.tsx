import React from 'react';
import { styled } from 'twin.macro';

const CenterAllContainerStyled = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
`;

const AuthPageContainer: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
  <CenterAllContainerStyled className={className}>{children}</CenterAllContainerStyled>
);

export default React.memo(AuthPageContainer);
