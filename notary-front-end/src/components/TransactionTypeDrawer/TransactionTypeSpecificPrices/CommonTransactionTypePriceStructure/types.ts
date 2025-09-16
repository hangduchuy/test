import type { GeneralFunction } from 'types/common';

export interface ICommonTransactionTypePrices {
  onSearch: (v: string) => void;
  searchPlaceholder?: string;
  fetchMoreData?: GeneralFunction;
  children: any;
}
