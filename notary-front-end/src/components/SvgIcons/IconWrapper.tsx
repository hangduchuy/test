import React from 'react';

import type { SvgIconProps } from './types';

const IconWrapper: React.FC<SvgIconProps> = ({ size = 25, color = 'black', children, ...props }) => (
  <div
    style={{
      width: `${size}px`,
      height: `${size}px`,
      fill: color,
    }}
    {...props}>
    {children}
  </div>
);

export default IconWrapper;
