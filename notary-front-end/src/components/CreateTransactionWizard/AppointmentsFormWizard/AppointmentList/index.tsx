import classNames from 'classnames';
import { getCommonAlertProps } from 'components/CreateTransactionWizard/helper2';
import { AnimatePresence } from 'framer-motion';
import React, { useEffect, useState } from 'react';
import SweetAlert from 'react-bootstrap-sweetalert';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import TransactionWizardAction from 'redux/transaction-wizard/transaction-wizard.action';
import type { IStep4Data, ReduxAppointment } from 'redux/transaction-wizard/types';
import type { GeneralFunction } from 'types/common';

import AppointmentRow from './AppointmentRow';

type IAppointmentListProps = {
  appointments: IStep4Data['reduxAppointments'] | undefined;
  selectedAppointmentIndex: number;
  onRowClick: GeneralFunction;
  shouldHideArrowIndicator: boolean;
  invalidAppointments: ReduxAppointment[];
};
const AppointmentList: React.FC<IAppointmentListProps> = ({
  appointments,
  selectedAppointmentIndex,
  onRowClick,
  shouldHideArrowIndicator,
  invalidAppointments,
}) => {
  const [selectedAppointment, setSelectedAppointment] = useState<ReduxAppointment>();

  const dispatch = useDispatch();
  const { t } = useTranslation();

  const handleRemoveAppointment = () => {
    if (selectedAppointment) {
      dispatch(TransactionWizardAction.removeStepElement('step4', selectedAppointment));
    }
  };

  useEffect(() => {
    setSelectedAppointment(undefined);
  }, [appointments, setSelectedAppointment]);

  return (
    <>
      <AnimatePresence initial={false}>
        <div className='flex flex-col items-stretch justify-center'>
          {appointments?.map((appointment, index, array) => {
            const isSelected = index === selectedAppointmentIndex;
            return (
              <AppointmentRow
                key={appointment.tempId}
                appointment={appointment}
                className={classNames({ 'border-b border-gray-border': index !== array.length - 1 })}
                index={index}
                isSelected={isSelected}
                isInvalid={invalidAppointments.includes(appointment)}
                onClickDelete={() => setSelectedAppointment(appointment)}
                onRowClick={onRowClick}
                shouldHideArrowIndicator={shouldHideArrowIndicator}
              />
            );
          })}
        </div>
      </AnimatePresence>
      <SweetAlert
        show={!!selectedAppointment}
        onCancel={() => setSelectedAppointment(undefined)}
        onConfirm={handleRemoveAppointment}
        {...getCommonAlertProps(t)}
      />
    </>
  );
};
export default React.memo(AppointmentList);
