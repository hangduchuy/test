import React from 'react';

import IconWrapper from './IconWrapper';
import type { SvgIconProps } from './types';

export const ArrowIcon: React.FC<SvgIconProps> = (props) => (
  <IconWrapper {...props}>
    <svg width='100%' height='100%' viewBox='0 0 18 16' fill='inherit' xmlns='http://www.w3.org/2000/svg'>
      <path
        id='Vector'
        d='M7.7327 15.7908C8.0326 16.0765 8.5074 16.0649 8.7931 15.765C9.0788 15.4651 9.0672 14.9903 8.7673 14.7046L2.51587 8.75H17.25C17.6642 8.75 18 8.4142 18 8C18 7.5858 17.6642 7.25 17.25 7.25H2.51577L8.7673 1.29533C9.0672 1.00964 9.0787 0.534905 8.7931 0.234975C8.5074 -0.0649448 8.0326 -0.076495 7.7327 0.209195L0.31379 7.27591C0.14486 7.43681 0.0449101 7.642 0.0139301 7.8554C0.00479008 7.9022 0 7.9506 0 8C0 8.0496 0.00480991 8.09801 0.0139799 8.14491C0.0450199 8.3582 0.14496 8.5633 0.31379 8.7241L7.7327 15.7908Z'
        fill='inherit'
      />
    </svg>
  </IconWrapper>
);
