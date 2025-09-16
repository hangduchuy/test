/* eslint-disable @typescript-eslint/naming-convention */

import type { CheckboxOptionType } from 'antd/lib/checkbox';
import type { CSSProperties, ReactElement, ReactNode } from 'react';
import type { GeneralFunction } from 'types/common';

/* eslint-disable import/prefer-default-export */
export enum INPUT_TYPE {
  TEXT = 'text',
  NUMBER = 'number',
  PASSWORD = 'password',
  SELECT = 'select',
  TEXT_AREA = 'textarea',
  FILE = 'file',
  CHECKBOX_GROUP = 'checkbox_group',
  EMAIL = 'email',
  CHECKBOX = 'checkbox',
  RADIO = 'radio',
  DATE_PICKER = 'date',
  TIME_PICKER = 'time_picker',
  RANGE_PICKER = 'range_picker',
  SWITCH = 'switch',
  AVATAR = 'avatar',
  TEXT_ONLY = 'text_only',
  TREE_SELECT = 'tree_select',
  TEXT_EDITOR = 'text_editor',
}

export enum LABEL_TYPE {
  inside = 'inside',
  left = 'left',
  right = 'right',
  above = 'above',
  under = 'under',
}

export interface ICommonBothTypeLabelProps {
  className?: string;
  label?: string | ReactElement;
  labelType?: LABEL_TYPE;
  extra?: ReactNode;
  onChange?: GeneralFunction;
  disabled?: boolean;
  placeholder?: string;
  options?: any;
  labelStyle?: CSSProperties;
  inputOptions?: any;
}

export interface ICommonBothTypeInputProps extends ICommonBothTypeLabelProps {
  name: string;
  type: INPUT_TYPE;
  containerStyle?: CSSProperties;
  responsiveLabel?: boolean;
}

export interface IOptionFields {
  value: string;
  label: string;
}

export interface IControlledInputOuterProps extends ICommonBothTypeInputProps {
  children?: ReactNode;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  options?: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  defaultValue?: any;
  defaultChecked?: boolean;
}

export interface ICommonInputProps extends ICommonBothTypeLabelProps {
  name: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  defaultValue?: any;
  defaultChecked?: boolean;
}

export interface ITextInputProps extends ICommonInputProps {
  type: INPUT_TYPE.TEXT | INPUT_TYPE.PASSWORD | INPUT_TYPE.EMAIL;
}

export interface ITextAreaInputProps extends ICommonInputProps {
  options?: { rows: number };
}

export interface ITextGroupInputProps extends ICommonInputProps {
  options?: { rows: number };
}

export interface IRadioAndSelectInputProps extends ICommonInputProps {
  options: IOptionFields[];
}

export interface ICheckboxInputProps extends ICommonInputProps {
  children?: ReactNode;
  checked?: boolean;
}

export interface ICheckboxGroupInputProps extends ICheckboxInputProps {
  options: Array<CheckboxOptionType | string>;
}

export interface IFileInputProps extends ICommonInputProps {
  options?: { accept?: string };
}
