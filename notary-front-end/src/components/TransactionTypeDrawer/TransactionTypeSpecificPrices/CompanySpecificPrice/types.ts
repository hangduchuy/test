import type { ICompany } from 'types/company';

export interface IPriceSettingsAsReactState {
  priceRON?: number;
  priceInPerson?: number;
  company?: ICompany;
}

export type OnPriceChangeFuncType = (inputValue: string, userId: string, isRON: boolean) => void;
export type OnPriceDeleteFuncType = (deletedPriceUserId: string, index?: number) => void;

export interface ITransactionTypeSpecificsInputProps {
  priceDetail?: IPriceSettingsAsReactState;
  index: number;
  isVisible: boolean;
  onPriceChange?: OnPriceChangeFuncType;
  onDelete?: OnPriceDeleteFuncType;
  onCreateNewPriceClick?: (company?: ICompany) => void;
  companyDetail?: ICompany;
}
