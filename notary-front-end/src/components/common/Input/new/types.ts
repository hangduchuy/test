import type { CSSProperties, ReactElement } from 'react';
import type { GeneralFunction, IPagination } from 'types/common';
import type { INPUT_TYPE, LABEL_TYPE } from 'types/input';

export interface ISelectAsyncProps {
  fetchNextPage?: GeneralFunction;
  refetch?: GeneralFunction;
  fetchMore?: GeneralFunction;
  fetchByQuery?: GeneralFunction;
  meta?: IPagination;
  loading?: boolean;
}

interface ITreeSelect {
  value: any;
  title: string | number;
}

export interface ICommonInputProps<T extends Record<string, any> = Record<string, any>> {
  name: keyof T;
  type?: INPUT_TYPE;
  placeholder?: string;
  value?: any;
  defaultValue?: any;
  onChange?: (value: any, ...rest: any) => void;
  onBlur?: GeneralFunction;
  inputSettings?: Record<string, any>;
  disabled?: boolean;
  inputOptions?: {
    value: any;
    label?: string | number;
    disabled?: boolean;
    children?: ITreeSelect[];
    title?: string | number;
  }[];
  inputClassName?: string;
  selectAsyncProps?: ISelectAsyncProps;
  inputRef?: any;
  onKeyUp?: GeneralFunction;
  onEnter?: GeneralFunction;
  addressSuggestion?: boolean;
  addressSuggestionSubFields?: {
    address1?: string;
    address2?: string;
    zip?: string;
    state?: string;
    city?: string;
    longtitude?: string;
    latitude?: string;
  };
  error?: string;
  setError?: GeneralFunction;
  step?: number;
  min?: number | string;
}

export interface ICheckboxPropsInCheckboxGroup {
  name: string;
  label: string;
  size?: Partial<{
    xs: number;
    sm: number;
    md: number;
    lg: number;
  }>;
  value?: boolean;
  disabled?: boolean;
}

export interface ICommonInputContainerProps<T extends Record<string, any> = Record<string, any>>
  extends ICommonInputProps<T> {
  label?: string | ReactElement;
  labelType?: LABEL_TYPE;
  className?: string;
  style?: CSSProperties;
  extra?: any;
  labelStyle?: CSSProperties;
  checkboxGroupProps?: ICheckboxPropsInCheckboxGroup[];
}
