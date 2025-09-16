import type { GeneralFunction } from 'types/common';

export interface ISearchBarProps {
  onSearch: GeneralFunction;
  options: { value: string; label: string }[];
  placeholder?: string;
  onSearchStart?: GeneralFunction;
  onChange?: GeneralFunction;
  value?: string;
}
