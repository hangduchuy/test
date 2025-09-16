import classNames from 'classnames';
import { ActionButtonStyled, CancelButton } from 'components/common/DefaultFormButton';
import React from 'react';
import type { GeneralFunction } from 'types/common';

import { getButtonLabel } from './helpers';

type DefaultPrimaryFooterSectionProps = {
  onPrevious?: GeneralFunction;
  onCancel?: GeneralFunction;
  disableCancel?: boolean;
  disablePrevious?: boolean;
  currentStep: number;
};
const DefaultPrimaryFooterSection: React.FC<DefaultPrimaryFooterSectionProps> = ({
  disableCancel,
  disablePrevious,
  onCancel,
  onPrevious,
  currentStep,
}) => (
  <div
    className={classNames('steps-action', {
      'have-cancel': !!onCancel,
    })}>
    {onPrevious && currentStep > 0 && (
      <ActionButtonStyled className='default-previous-button' disabled={disablePrevious} onClick={onPrevious}>
        {getButtonLabel('previous')}
      </ActionButtonStyled>
    )}

    {onCancel && (
      <CancelButton className='default-cancel-button' disabled={disableCancel} onClick={onCancel}>
        {getButtonLabel('cancel')}
      </CancelButton>
    )}

    <div className='wizard-save-button' />
  </div>
);

export default DefaultPrimaryFooterSection;
