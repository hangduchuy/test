import { Tooltip } from 'antd';
import type { ButtonHTMLType } from 'antd/lib/button/button';
import classNames from 'classnames';
import type { ReactElement } from 'react';
import React from 'react';
import type { GeneralFunction } from 'types/common';

import ButtonWithSpinner from '.';

type IIconButtonProps = {
  icon: ReactElement;
  tooltip?: string;
  onClick: GeneralFunction;
  buttonClassName?: string;
  iconClassName?: string;
  htmlType?: ButtonHTMLType;
  isLoading?: boolean;
  disabled?: boolean;
};

const IconButton: React.FC<IIconButtonProps> = ({
  icon,
  tooltip,
  onClick,
  buttonClassName,
  iconClassName,
  htmlType = 'button',
  isLoading = false,
  disabled = false,
}) => (
  <ButtonWithSpinner
    disabled={disabled}
    isLoading={isLoading}
    htmlType={htmlType}
    className={classNames('!p-0 !m-0 !w-auto !h-auto', buttonClassName)}
    buttonType='text'
    onClick={onClick}>
    <Tooltip title={tooltip}>
      {React.cloneElement(icon, {
        className: classNames('!text-title-subtext text-lg transition', iconClassName),
      })}
    </Tooltip>
  </ButtonWithSpinner>
);

export default IconButton;
