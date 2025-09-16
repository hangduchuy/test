// export interface IActiveSlideInData {
//   main:
// }

import type { ISlideInProps } from 'components/SlideIn/types';
import type { CSSProperties } from 'react';
import type { GeneralFunction } from 'types/common';

export interface IWithSlideInComponentProps<T = Record<string, any>> {
  children: any;
  slideInVisible?: boolean;
  mainContentDataWhenSlideIn?: T[];
  mainContentDataConverter?: GeneralFunction;
  displayDataKeysWhenSlideIn?: (keyof T)[];
  onContentClick?: GeneralFunction;
  highlightActiveContent?: boolean;
  activeKey?: string | number;
  renderExtraWhenSlideIn?: any;
  slideInStyle?: CSSProperties;
  mobileThreshold?: number;
  className?: string;
  slideInProps?: ISlideInProps;
}
