import IconComponent from 'components/common/IconComponent';
import useRoleCheck from 'hooks/useRoleCheck';
import { ActionButtonStyled } from 'pages/Appointments/styled';
import React from 'react';
import type { IAppointment } from 'types/appointments';
import type { GeneralFunction } from 'types/common';
import { hexToRgb } from 'utils';

const ContactNLabelButtons: React.FC<{
  contactClick?: GeneralFunction;
  shippingLabelClick?: GeneralFunction;
  viewRatingClick?: GeneralFunction;
  shippingLabelLoading?: boolean;
  containerClassName?: string;
  unreadMessageCount?: number;
  appointment: IAppointment;
}> = ({
  contactClick,
  viewRatingClick,
  shippingLabelClick,
  containerClassName = '',
  appointment,
  unreadMessageCount,
  shippingLabelLoading,
}) => {
  const { isNotary } = useRoleCheck();
  return (
    <div className={containerClassName}>
      {!!contactClick && (
        <ActionButtonStyled
          className='gx-p-0'
          onClick={(e) => {
            e.stopPropagation();
            contactClick?.(appointment);
          }}
          buttonType='text'
          color={hexToRgb('#038fde', 0.7)}
          colorOnHover='#038fde'>
          <div className='gx-d-flex gx-align-items-center'>
            <IconComponent
              className='gx-mr-1'
              style={{ transform: 'rotateY(180deg)' }}
              name='chat'
              color='038fde'
              size={13}
            />
            <span>
              {isNotary ? 'Message Client' : 'Message Notary'}
              {unreadMessageCount === 0 || !unreadMessageCount ? '' : ` (${unreadMessageCount})`}
            </span>
          </div>
        </ActionButtonStyled>
      )}
      {shippingLabelClick && !appointment.signatoryTransactionType && (
        <ActionButtonStyled
          isLoading={!!shippingLabelLoading}
          spinnerColor='038fde'
          className='gx-p-0'
          onClick={(e) => {
            e.stopPropagation();
            shippingLabelClick?.(appointment);
          }}
          buttonType='text'
          color={hexToRgb('#038fde', 0.7)}
          colorOnHover='#038fde'>
          <div className='gx-d-flex gx-align-items-center'>
            <IconComponent
              className='gx-mr-1'
              style={{ transform: 'rotateY(180deg)' }}
              name='ticket-new'
              color='038fde'
              size={13}
            />
            <span>Shipping Label</span>
          </div>
        </ActionButtonStyled>
      )}
      {viewRatingClick && isNotary && (
        <ActionButtonStyled
          spinnerColor='038fde'
          className='gx-p-0 rate-client-btn'
          onClick={(e) => {
            e.stopPropagation();
            viewRatingClick();
          }}
          buttonType='text'
          color={hexToRgb('#038fde', 0.7)}
          colorOnHover='#038fde'>
          <div className='gx-d-flex gx-align-items-center'>
            <IconComponent
              className='gx-mr-1'
              style={{ transform: 'rotateY(180deg)' }}
              name='star-o'
              color='038fde'
              size={13}
            />
            <span>Rate Client</span>
          </div>
        </ActionButtonStyled>
      )}
    </div>
  );
};

export default ContactNLabelButtons;
