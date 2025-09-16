import type { ButtonWithSpinnerType } from 'components/common/ButtonWithSpinner/types';
import { NewCardActionButtonStyled } from 'pages/Appointments/styled';
import React from 'react';

const CardActionButtonContainer: React.FC<{ single?: boolean } & ButtonWithSpinnerType> = ({
  children,
  single,
  ...props
}) => (
  <div className={`${single ? 'w-full' : ''} flex items-center md:w-full`}>
    <NewCardActionButtonStyled width='auto' height='auto' buttonType='text' color='#1E73BE' {...props}>
      <span className='py-2 md:py-0 md:text-left'>{children}</span>
    </NewCardActionButtonStyled>
  </div>
);

export default CardActionButtonContainer;
