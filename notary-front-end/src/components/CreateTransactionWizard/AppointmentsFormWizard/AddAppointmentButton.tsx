import classNames from 'classnames';
import React from 'react';
import type { GeneralFunction } from 'types/common';

type IAddAppointmentButtonProps = {
  onClick: GeneralFunction;
  selectedIndex: number;
};
const AddAppointmentButton: React.FC<IAddAppointmentButtonProps> = ({ onClick, selectedIndex }) => (
  <div
    className={classNames(
      'px-3 py-4 rounded-md cursor-pointer flex justify-between items-center border border-dashed border-primary text-primary',
      {
        'bg-[#DCDAF1] font-medium': selectedIndex === -1,
      },
    )}
    onClick={onClick}>
    + New Appointment
  </div>
);

export default AddAppointmentButton;
