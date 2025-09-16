import type { GeneralFunction } from 'types/common';

export interface ITabProps {
  defaultActiveKey?: string | number;
  tabPosition?: 'left' | 'top';
  onTabClick?: (...args: any) => void;
  children: any[];
  className?: string;
  mobileThreshold?: number;
  displayMenuInMobile?: boolean;
  maskClosable?: boolean;
  onContentClick?: GeneralFunction;
  activeKey?: string | number;
}

export interface ITabPaneProps {
  key: string | number;
  children?: any;
  tab?: any;
  disabled?: boolean;
}

export interface ITabSingleNavProps {
  children: any;
  active: boolean;
  onClick?: (...args: any) => void;
  compKey: string | number;
  disabled?: boolean;
}

export interface ITabContentProps {
  children: any;
  active: boolean;
  className?: string;
}
