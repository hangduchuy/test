import type { CSSProperties } from 'react';
import type { GeneralFunction } from 'types/common';

export interface ISweetAlertAsModal {
  customClass: string;
  show: boolean;
  info: boolean;
  danger: boolean;
  warning: boolean;
  error: boolean;
  showCancel: boolean;
  confirmBtnText: string;
  confirmBtnBsStyle: CSSProperties;
  cancelBtnText: string;
  title: any;
  onConfirm: GeneralFunction;
  onCancel: GeneralFunction;
  focusConfirmBtn: boolean;
  children: any;
}
