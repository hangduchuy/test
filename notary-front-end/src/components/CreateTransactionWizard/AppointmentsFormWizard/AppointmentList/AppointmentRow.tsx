import { DeleteOutlined, ExclamationCircleFilled } from '@ant-design/icons';
import { Tooltip } from 'antd';
import classNames from 'classnames';
import IconButton from 'components/common/ButtonWithSpinner/IconButton';
import RowTransition from 'components/CreateTransactionWizard/RowTransition';
import Chevron from 'components/Icons/Chevron';
import { FORMAT_DATE_TIME_US_FOR_DISPLAY } from 'constants/days';
import moment from 'moment';
import React, { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import TransactionWizardAction from 'redux/transaction-wizard/transaction-wizard.action';
import type { ReduxAppointment } from 'redux/transaction-wizard/types';
import type { GeneralFunction } from 'types/common';

type IAppointmentRowProps = {
  appointment: ReduxAppointment;
  index: number;
  onRowClick: GeneralFunction;
  className: string;
  isSelected: boolean;
  isInvalid: boolean;
  shouldHideArrowIndicator: boolean;
  onClickDelete: GeneralFunction;
};

const AppointmentRow: React.FC<IAppointmentRowProps> = ({
  isSelected,
  isInvalid,
  index,
  appointment,
  onRowClick,
  className,
  shouldHideArrowIndicator,
  onClickDelete,
}) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();

  const renderTimes = useRef<number>(0);
  renderTimes.current += 1;

  useEffect(() => {
    // when it's not just created, but users navigate back and forth instead, it only takes 2 render cycles (first-time created and dispatch editStepElement (set justCreated to false))
    // so we need to add the missing one for it to skip the long transition duration
    if (!appointment.justCreated) {
      renderTimes.current += 1;
    }

    dispatch(
      TransactionWizardAction.editStepElement('step4', {
        ...appointment,
        justCreated: false,
      }),
    );
  }, []);

  // when an appointment's just created, it takes 3 render cycles (dispatch addStepElement, setSelectedIndex and dispatch editStepElement (set justCreated to false))
  // so the first 3 render cycles should have a longer transition duration to perform the newly-added highlight effect
  const transitionDuration = renderTimes.current > 3 ? 0.1 : undefined;

  return (
    <RowTransition animateBackgroundColor={isSelected ? '#DCDAF1' : undefined} transitionDuration={transitionDuration}>
      <div
        onClick={(event) => onRowClick.call(null, event, index)}
        className={classNames('px-3 py-4 rounded-md cursor-pointer flex justify-between items-center', className)}>
        <div className='flex items-center gap-2'>
          {isInvalid && (
            <Tooltip title={t('transactionWizard.appointments.notValidDataTooltip')}>
              <ExclamationCircleFilled
                style={{
                  color: '#E41E4D',
                }}
              />
            </Tooltip>
          )}
          <p className={classNames('m-0', { 'font-medium text-primary': isSelected })}>
            {moment(`${appointment.date} ${appointment.signedTime}` || '').format(FORMAT_DATE_TIME_US_FOR_DISPLAY)}
          </p>
        </div>

        <div className='flex items-center gap-2'>
          <IconButton
            icon={<DeleteOutlined />}
            tooltip='Delete Appointment'
            onClick={onClickDelete}
            iconClassName='hover:!text-red'
          />
          <Chevron
            className={classNames(
              {
                hidden: shouldHideArrowIndicator,
              },
              'w-3 h-3',
            )}
            direction='right'
            color='#038fde'
          />
        </div>
      </div>
    </RowTransition>
  );
};

export default React.memo(AppointmentRow);
