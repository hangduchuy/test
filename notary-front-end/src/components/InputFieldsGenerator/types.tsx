import type { ICommonInputContainerProps } from 'components/common/Input/new/types';
import type { ReactElement } from 'react';
import type { LABEL_TYPE } from 'types/input';

interface CommonLabelProps {
  label?: string | ReactElement;
  labelType?: LABEL_TYPE;
}

interface CommonFields<T extends Record<string, any> = Record<string, any>>
  extends CommonLabelProps,
    ICommonInputContainerProps<T> {}

export interface ISize {
  lg?: number;
  md?: number;
  xl?: number;
  sm?: number;
  xs?: number;
  span?: number;
}

export interface InputPropsSideField extends CommonFields {
  size?: number | ISize;
}

export interface InputProps<T extends Record<string, any> = Record<string, any>> extends CommonFields<T> {
  sideFields?: InputPropsSideField[];
  allowAddMore?: boolean;
  draggable?: boolean;
}

export interface DataSideFieldProps extends CommonLabelProps {
  value: any;
  size?: number | ISize;
}

export interface DataFieldProps extends CommonLabelProps {
  value: any;
  sideFields?: DataSideFieldProps[];
}
