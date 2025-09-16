import ButtonWithSpinner from 'components/common/ButtonWithSpinner';
import React from 'react';
import { useTranslation } from 'react-i18next';
import type { GeneralFunction } from 'types/common';

type ICustomPrimaryFooterProps = {
  onOkClick: GeneralFunction;
  onBackClick: GeneralFunction;
  currentStep: number;
};

const CustomPrimaryFooterSection: React.FC<ICustomPrimaryFooterProps> = ({ onBackClick, onOkClick, currentStep }) => {
  const { t } = useTranslation();

  const labels: Record<number, string> = {
    1: t('transactionWizard.signatories.unsavedChangesMessage'),
    2: t('transactionWizard.documents.unsavedChangesMessage'),
    3: t('transactionWizard.appointments.unsavedChangesMessage'),
  };

  return (
    <div className='flex items-center justify-center gap-4'>
      <p className='mb-0'>{labels[currentStep]}</p>
      <div className='flex'>
        <ButtonWithSpinner className='!text-primary !p-0' width='auto' buttonType='text' onClick={onOkClick}>
          Ok
        </ButtonWithSpinner>
        <ButtonWithSpinner className='!text-secondary !p-0' width='auto' buttonType='text' onClick={onBackClick}>
          Back
        </ButtonWithSpinner>
      </div>
    </div>
  );
};

export default React.memo(CustomPrimaryFooterSection);
