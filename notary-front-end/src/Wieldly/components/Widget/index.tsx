import { Card } from 'antd';
import type { CSSProperties, ReactNode } from 'react';
import React from 'react';

type IWidgetProps = {
  title?: ReactNode;
  className?: string;
  children?: ReactNode;
  styleName?: string;

  cover?: ReactNode;
  extra?: ReactNode;
  actions?: ReactNode[];
  style?: CSSProperties;
};

const Widget: React.FC<IWidgetProps> = ({
  title,
  className,
  children,
  styleName,
  cover,
  extra,
  actions,
  style = {},
}) => (
  <Card
    title={title}
    actions={actions}
    cover={cover}
    className={`gx-card-widget ${styleName} ${className}`}
    extra={extra}
    style={style}>
    {children}
  </Card>
);

export default Widget;
