import { InputNumber } from 'antd';
import React from 'react';

import type { ICommonInputProps } from './types';

const NumberInput: React.FC<ICommonInputProps> = ({
  disabled,
  name,
  placeholder,
  defaultValue,
  inputClassName,
  onChange,
  value,
  onBlur,
  step,
  min,
}) => (
  <InputNumber
    disabled={disabled}
    className={`number-input ${inputClassName}`}
    onChange={onChange}
    value={value}
    defaultValue={defaultValue}
    placeholder={placeholder}
    name={name}
    onBlur={onBlur}
    step={step}
    min={Number(min)}
    type='number'
  />
);

export default React.memo(NumberInput);
