import { Input } from 'antd';
import type { ButtonType } from 'antd/lib/button';
import ButtonWithSpinner from 'components/common/ButtonWithSpinner';
import React, { useState } from 'react';
import type { GeneralFunction } from 'types/common';

const NotaryPriceChangeInput: React.FC<{
  buttonType?: ButtonType;
  defaultValue?: number;
  inputName?: string;
  onCancel?: GeneralFunction;
  onSave?: GeneralFunction;
}> = ({ buttonType, defaultValue, inputName, onSave, onCancel }) => {
  const [price, setPrice] = useState<number>();
  return (
    <div className='flex h-8 items-center gap-2'>
      <Input
        prefix='$'
        size='small'
        type='number'
        name={inputName}
        min={0}
        defaultValue={defaultValue || 0}
        onChange={(e) => {
          setPrice(+e.target.value);
        }}
        style={{
          padding: 0,
          paddingLeft: '5px',
          width: '6rem',
          height: buttonType === 'text' ? '1.7rem' : 'inherit',
        }}
      />
      <div style={{ height: 'inherit' }}>
        <ButtonWithSpinner
          className='cursor-pointer'
          buttonType={buttonType}
          style={{
            height: 'inherit',
            width: '4rem',
            marginRight: buttonType !== 'text' ? '5px' : 0,
          }}
          color={buttonType !== 'text' ? 'white' : '#038fde'}
          border='none'
          onClick={() => {
            onSave?.(price);
          }}>
          Save
        </ButtonWithSpinner>
        <ButtonWithSpinner
          className='cursor-pointer hover:opacity-70'
          buttonType={buttonType}
          style={{
            height: 'inherit',
            width: '4rem',
          }}
          spinnerColor='red'
          color={buttonType !== 'text' ? 'white' : 'red'}
          bgColor={buttonType !== 'text' ? 'red' : undefined}
          border='none'
          onClick={() => {
            onCancel?.(false);
          }}>
          Cancel
        </ButtonWithSpinner>
      </div>
    </div>
  );
};
export default NotaryPriceChangeInput;
