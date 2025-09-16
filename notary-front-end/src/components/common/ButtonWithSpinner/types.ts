import type { ButtonType } from 'antd/lib/button';
import type { ButtonHTMLType } from 'antd/lib/button/button';
import type { CSSProperties } from 'react';

export interface ButtonWithSpinnerProps {
  buttonType: ButtonType;
  htmlType: ButtonHTMLType;
  width: string;
  height: string;
  isLoading: boolean;
  className: string;
  children: any;
  onClick: (...args: any[]) => void;
  danger: boolean;
  rest: any;
  spinnerColor: string;
  color: string;
  colorOnHover: string;
  bgColor: string;
  bgColorOnHover: string;
  borderColor: string;
  borderColorOnHover: string;
  border: string;
  style?: CSSProperties;
  rounded?: boolean;
  disabled?: boolean;
}

export type ButtonWithSpinnerType = Partial<ButtonWithSpinnerProps>;
