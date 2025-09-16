import { ArrowLeftOutlined } from '@ant-design/icons';
import classNames from 'classnames';
import ButtonWithSpinner from 'components/common/ButtonWithSpinner';
import { ConfirmButton } from 'components/common/DefaultFormButton';
import Portal from 'components/common/Portal';
import deviceSizes from 'constants/deviceSizes';
import useWindowSize from 'hooks/useWindowSize';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import TransactionWizardSelectors from 'redux/transaction-wizard/transaction-wizard.selectors';

import type { AppointmentSection, ITransactionFormProps } from '../types';
import AddAppointmentButton from './AddAppointmentButton';
import AppointmentDetail from './AppointmentDetail';
import AppointmentList from './AppointmentList';

const AppointmentsFormWizard: React.FC<ITransactionFormProps> = ({
  onClickNext,
  isActive,
  btnContainerQuerySelector,
  buttonLabel,
  nextLoading,
  invalidAppointments,
}) => {
  const { reduxAppointments } = useSelector(TransactionWizardSelectors.getStep4);
  const { isMobile } = useWindowSize(deviceSizes.numbers.md);
  const detailSectionRef = useRef<HTMLDivElement | null>(null);
  const listSectionRef = useRef<HTMLDivElement | null>(null);
  const [currentSection, setCurrentSection] = useState<AppointmentSection>('list');

  const [isFormDirty, setIsFormDirty] = useState(false);
  const [selectedAppointmentIndex, setSelectedAppointmentIndex] = useState(-1);
  const shouldHideList = isMobile && currentSection !== 'list';
  const shouldHideDetail = isMobile && currentSection !== 'detail';
  const shouldHideBackButton = !isMobile;
  const shouldHideArrowIndicator = !isMobile;

  useEffect(() => {
    if (selectedAppointmentIndex === reduxAppointments.length) {
      setSelectedAppointmentIndex((prevSelectedIndex) => prevSelectedIndex - 1);
    }
  }, [reduxAppointments.length, selectedAppointmentIndex]);

  const handleScrollToTopOnDone = useCallback(() => {
    if (detailSectionRef && detailSectionRef.current) {
      detailSectionRef.current.scrollTop = 0;
    }
    if (selectedAppointmentIndex === -1) {
      setSelectedAppointmentIndex(0);
      if (listSectionRef && listSectionRef.current) {
        listSectionRef.current.scrollTop = 0;
      }
    }
  }, [selectedAppointmentIndex]);

  const handleRowClick = useCallback((_, index) => {
    setSelectedAppointmentIndex(index);
    setCurrentSection('detail');
  }, []);

  return (
    <div className='last-fill-remaining-space grid grid-cols-1 !p-0 md:grid-cols-12'>
      <div
        ref={listSectionRef}
        className={classNames('md:col-span-3 px-4  md:border-r md:border-gray-border overflow-auto py-6', {
          hidden: shouldHideList,
        })}>
        <AppointmentList
          invalidAppointments={invalidAppointments || []}
          shouldHideArrowIndicator={shouldHideArrowIndicator}
          appointments={reduxAppointments}
          selectedAppointmentIndex={selectedAppointmentIndex}
          onRowClick={handleRowClick}
        />
        <AddAppointmentButton
          onClick={() => {
            setSelectedAppointmentIndex(-1);
            setCurrentSection('detail');
          }}
          selectedIndex={selectedAppointmentIndex}
        />
      </div>
      <div
        ref={detailSectionRef}
        className={classNames('md:col-span-9 md:px-4 overflow-y-auto overflow-x-hidden py-6', {
          hidden: shouldHideDetail,
        })}>
        <div
          className={classNames('mb-2', {
            hidden: shouldHideBackButton,
          })}>
          <ButtonWithSpinner
            style={{
              fontSize: '18px',
              width: 'auto',
            }}
            color='#038fde'
            buttonType='text'
            onClick={() => setCurrentSection('list')}>
            <div className='flex items-center gap-1'>
              <ArrowLeftOutlined
                style={{
                  fontSize: '18px',
                  color: '#038fde',
                }}
              />
              <span className='text-primary'>BACK</span>
            </div>
          </ButtonWithSpinner>
        </div>

        <AppointmentDetail
          setIsFormDirty={setIsFormDirty}
          disableFetching={nextLoading}
          onDone={handleScrollToTopOnDone}
          appointment={reduxAppointments?.[selectedAppointmentIndex]}
          selectedAppointmentIndex={selectedAppointmentIndex}
        />
      </div>

      <Portal containerQuerySelector={btnContainerQuerySelector}>
        <ConfirmButton
          disabled={false}
          isLoading={nextLoading}
          className={classNames({ 'gx-d-none': !isActive })}
          onClick={() => {
            const hasUnsavedChanges = selectedAppointmentIndex === -1 && isFormDirty;
            onClickNext?.({
              step4: {
                hasUnsavedChanges,
              },
            });
          }}
          htmlType='submit'>
          {buttonLabel}
        </ConfirmButton>
      </Portal>
    </div>
  );
};

export default React.memo(AppointmentsFormWizard);
