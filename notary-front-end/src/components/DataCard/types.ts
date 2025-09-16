import type { CSSProperties, ReactElement } from 'react';
import type { GeneralFunction } from 'types/common';

export interface IAvatarSizes {
  width?: string | number;
  height?: string | number;
}

export interface IDataCardProps {
  main?: ReactElement | string;
  sub?: ReactElement | string;
  extra?: string[] | ReactElement[];
  action?: {
    delete?: GeneralFunction;
    edit?: GeneralFunction;
    route?: string;
  };
  height?: string;
  width?: string;
  mobileWidth?: string;
  mobileHeight?: string;
  avatar?: string | ReactElement | (string | ReactElement)[];
  originAvatar?: string | string[];
  avatarSizes?: IAvatarSizes;
  avatarSizesMobile?: IAvatarSizes;
  status?: string;
  statusTooltip?: string;
  statusTooltipColor?: string;
  hideAvatar?: boolean;
  onClick?: GeneralFunction;
  rightSide?: ReactElement;
  className?: string;
  responsive?: boolean;
  mobileThreshold?: number;
  style?: CSSProperties;
  children?: ReactElement;
}
