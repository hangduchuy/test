import type { CSSProperties, ReactElement } from 'react';

export interface IBaseStructureProps {
  leftSide?: ReactElement | string;
  rightSide?: ReactElement | string;
  children?: any;
  header?: ReactElement | string;
  headerIconName?: string;
  headerSide?: ReactElement | string;
  headerBelow?: ReactElement | string;
  headerStyle?: CSSProperties;
  mobileThreshold?: number;
  hideLeftBar?: boolean;
  loading?: boolean;
  leftSideProps?: Partial<{
    mobileToggleIconName: string;
    mobileToggleIconStyle: CSSProperties;
  }>;
  headerButton?: ReactElement;
}
