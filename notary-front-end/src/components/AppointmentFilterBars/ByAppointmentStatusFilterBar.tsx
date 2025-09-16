import FilterBar from 'components/common/FilterBar';
import type { ISingleFilterOptionProps } from 'components/common/FilterBar/types';
import { FilterContainerStyled } from 'pages/styled';
import React from 'react';
import { AssignmentStatus } from 'types/appointmentAssignments';

const ByAppointmentStatusFilterBar: React.FC = () => {
  const options: ISingleFilterOptionProps[] = [
    {
      value: AssignmentStatus.PENDING,
      label: 'Requested',
    },
    {
      value: AssignmentStatus.APPROVED,
      label: 'Accepted',
    },
  ];
  return (
    <FilterContainerStyled>
      <FilterBar notSpecifiedValueLabel='All Appointments' options={options} name='status' />
    </FilterContainerStyled>
  );
};

export default React.memo(ByAppointmentStatusFilterBar);
