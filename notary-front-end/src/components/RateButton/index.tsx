import { StarOutlined } from '@ant-design/icons';
import ButtonWithSpinner from 'components/common/ButtonWithSpinner';
import type { ButtonWithSpinnerType } from 'components/common/ButtonWithSpinner/types';
import React from 'react';
import { useTranslation } from 'react-i18next';
import type { IAppointment } from 'types/appointments';

const RateButton: React.FC<
  ButtonWithSpinnerType & {
    onVoteClick?: (appointment: IAppointment) => void;
    appointment?: IAppointment;
  }
> = ({ onVoteClick, appointment, ...props }) => {
  const { t } = useTranslation();

  return (
    <ButtonWithSpinner
      color='#038fde'
      style={{
        padding: 0,
        justifyContent: 'start',
        marginLeft: '5px',
      }}
      className='rate-btn'
      onClick={(e) => {
        e.stopPropagation();
        if (!appointment) return;
        onVoteClick?.(appointment);
      }}
      buttonType='text'
      {...props}>
      <StarOutlined className='text-lg' />
      {t('button.rate')}
    </ButtonWithSpinner>
  );
};

export default RateButton;
