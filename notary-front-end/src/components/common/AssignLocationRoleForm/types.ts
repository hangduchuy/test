import type { CSSProperties, ReactElement } from 'react';
import type { GeneralFunction } from 'types/common';

export interface ICommonDataProp extends Record<string, any> {
  id: string;
}

export interface ICommonColumnProps<T extends ICommonDataProp> {
  data?: T[];
  dataMapper?: (v: T) => { component: string | ReactElement; className?: string; disableRow?: boolean };
  isMobile?: boolean;
  hidden?: boolean;
  onTitleButtonClick?: GeneralFunction;
  loading?: boolean;
}

export interface ILeftColumn<T extends ICommonDataProp = any>
  extends ICommonColumnProps<T>,
    Partial<{
      title: string;
      onChange: (value: any, record: T) => any;
      onDelete: (v: T) => any;
      values: Record<string, string>;
    }> {}

export interface IRightColumn<T extends ICommonDataProp = any>
  extends ICommonColumnProps<T>,
    Partial<{
      onClick: (v: T) => any;
      onSearch?: (v: string) => any;
      onScroll?: GeneralFunction;
    }> {}

export interface IAssignLocationRoleForm<T extends ICommonDataProp = any, K extends ICommonDataProp = any> {
  leftProps: ILeftColumn<T>;
  rightProps: IRightColumn<K>;
  style?: CSSProperties;
  minimizeThreshold?: number;
  className?: string;
}
