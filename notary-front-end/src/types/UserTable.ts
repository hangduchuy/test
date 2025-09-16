import type { Dispatch, NamedExoticComponent, SetStateAction } from 'react';
import type { GeneralFunction } from 'types/common';
import type { IService } from 'types/services';
import type { IDocumentType, IUser } from 'types/user';

export interface IUserDetailDrawerProps {
  drawerVisibility?: boolean;
  onClose?: GeneralFunction;
  selectedUserId: string;
  refetchUsers?: GeneralFunction;
}

export interface ITabDetailCommonProps {
  user: IUser;
  setActiveDocument?: Dispatch<SetStateAction<IDocumentType | undefined>>;
  serviceTypes?: IService[];
  refetchUserData?: GeneralFunction;
}

export interface ITabsData {
  Component: NamedExoticComponent<ITabDetailCommonProps>;
  titleId: string;
}

export interface TableDataProps extends IUser {
  key?: any;
}

export interface TableColumnProps {
  title: string;
  dataIndex: string;
  sorter?: () => number;
  multiple?: number;
}
