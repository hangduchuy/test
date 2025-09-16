import type { GeneralFunction } from 'types/common';

export interface ISearchBarProps {
  placeholder?: string;
  onSearchConfirm?: GeneralFunction;
  onSearchTyping?: GeneralFunction;
  name?: string;
  options?: any[];
  value?: string;
  onChange?: GeneralFunction;
}
