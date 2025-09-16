import type { GeneralFunction } from 'types/common';

export interface ISingleFilterOptionProps {
  label: any;
  value: any;
  disabled?: boolean;
}

export interface IMultipleFilterOptionsProps {
  main: ISingleFilterOptionProps;
  options: ISingleFilterOptionProps[];
  disabled?: boolean;
}

export interface IFilterBarProps {
  options: ISingleFilterOptionProps[];
  className?: string;
  onChange?: GeneralFunction;
  name: string;
  label?: string;
  notSpecifiedValueLabel?: string;
  placeholder?: string;
  defaultValue?: any;
  disabled?: boolean;
  inputSettings?: Record<string, any>;
}
