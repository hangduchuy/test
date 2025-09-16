import type { IUser } from 'types/user';

export interface IPriceSettingsAsReactState {
  priceRON?: number;
  priceInPerson?: number;
  user?: IUser;
}

export type OnPriceChangeFuncType = (inputValue: string, userId: string, isRON: boolean) => void;
export type OnPriceDeleteFuncType = (deletedPriceUserId: string, index?: number) => void;

export interface ITransactionTypeSpecificsInputProps {
  priceDetail?: IPriceSettingsAsReactState;
  index: number;
  isVisible: boolean;
  onPriceChange?: OnPriceChangeFuncType;
  onDelete?: OnPriceDeleteFuncType;
  onCreateNewPriceClick?: (user?: IUser) => void;
  userDetail?: IUser;
}
