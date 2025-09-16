import type { ReactElement } from 'react';
import type { GeneralFunction } from 'types/common';

export interface ISummaryBoxProps {
  title?: string;
  mainData?: string;
  active?: boolean;
  onClick?: GeneralFunction;
  clasName?: string;
  mainDataColor?: string;
  mark?: string | ReactElement;
}
