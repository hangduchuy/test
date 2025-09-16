import { TreeSelect } from 'antd/es';
import React from 'react';
import { styled } from 'twin.macro';

import type { ICommonInputProps } from './types';

const TreeSelectStyled = styled(TreeSelect)<{ allowClear?: boolean; value?: any }>`
  width: 100%;
`;

const TreeSelectInput: React.FC<ICommonInputProps> = ({
  disabled,
  placeholder,
  defaultValue,
  inputOptions,
  onChange,
  onBlur,
  value,
}) => (
  <TreeSelectStyled
    disabled={disabled}
    placeholder={placeholder || 'Select...'}
    defaultValue={defaultValue === undefined ? undefined : defaultValue}
    value={value === undefined ? undefined : value}
    treeData={inputOptions}
    onBlur={onBlur}
    onChange={onChange}
    dropdownClassName='custom-tree-select-input'
  />
);

export default React.memo(TreeSelectInput);
