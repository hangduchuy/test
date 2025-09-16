import classNames from 'classnames';
import ButtonWithSpinner from 'components/common/ButtonWithSpinner';
import React from 'react';

import type { IAddSignatoryRowButtonProps } from './types';

const AddRowButton: React.FC<IAddSignatoryRowButtonProps> = ({ onClick, buttonText, shape = 'circle' }) => (
  <div className='border-gray-border flex cursor-pointer items-center p-3 ' onClick={onClick}>
    <div
      className={classNames(
        `!w-10 !h-10  !mr-3  border-dashed border border-primary text-primary flex items-center justify-center text-base font-medium ${
          shape === 'circle' ? 'rounded-full' : 'rounded-lg'
        }`,
      )}>
      +
    </div>
    <ButtonWithSpinner className='!text-primary' onClick={onClick} buttonType='text'>
      {buttonText}
    </ButtonWithSpinner>
  </div>
);
export default React.memo(AddRowButton);
