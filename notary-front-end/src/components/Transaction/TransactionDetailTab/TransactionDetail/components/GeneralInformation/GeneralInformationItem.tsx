import React from 'react';

import type { GeneralInformationItemProps } from '../../types';

const GeneralInformationItem: React.FC<GeneralInformationItemProps> = ({ title, value, className }) => (
  <div className={`flex gap-2 leading-9 ${className}`}>
    <div className='text-label-color w-32 text-sm'>{title}</div>
    <div className='flex-1 text-base'>{value}</div>
  </div>
);

export default React.memo(GeneralInformationItem);
