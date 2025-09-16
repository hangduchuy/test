import type { CSSProperties, ReactNode } from 'react';
import type { GeneralFunction } from 'types/common';

export interface ISlideInProps {
  visible?: boolean;
  onClose?: GeneralFunction;
  children: any;
  mobileThreshold?: number;
  title?: string | ReactNode | ReactNode[];
  className?: string;
  style?: CSSProperties;
  borderedTitle?: boolean;
}
