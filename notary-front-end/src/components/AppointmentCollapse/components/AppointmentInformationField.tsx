import type { ReactElement } from 'react';
import React from 'react';

const AppointmentInformationField: React.FC<{
  label?: string | ReactElement;
  value?: React.ReactNode | string;
}> = ({ label, value }) => (
  <div className='appointment-information-field flex flex-col gap-1'>
    <span className='text-sm'>{label}</span>
    <div className='text-dark-color text-base font-medium'>{value}</div>
  </div>
);

export default React.memo(AppointmentInformationField);
