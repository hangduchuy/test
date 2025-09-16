import type { ReactElement } from 'react';
import React from 'react';

const AppointmentCollapseDetail: React.FC<{ title: string | ReactElement; children: string | ReactElement }> = ({
  title,
  children,
}) => (
  <div className='pt-4 first:pt-0'>
    <div className='text-lg font-semibold'>{title}</div>
    <div className='flex items-center pl-2 pt-3'>{children}</div>
  </div>
);

export default React.memo(AppointmentCollapseDetail);
