import FilterBar from 'components/common/FilterBar';
import type { ISingleFilterOptionProps } from 'components/common/FilterBar/types';
import { LoggerActionEnum } from 'constants/logger';
import { FilterContainerStyled } from 'pages/styled';
import React from 'react';
import type { GeneralFunction } from 'types/common';

const TransactionLogFilters: React.FC<{
  onUserFilterScrollToGetNextData: GeneralFunction;
  userFilterOptions: ISingleFilterOptionProps[];
}> = ({ userFilterOptions }) => {
  const filterByActionOptions = Object.entries(LoggerActionEnum).map(([value, label]) => ({ label, value }));

  return (
    <div className='border-gray-border flex flex-wrap border-b p-4'>
      <FilterContainerStyled style={{ width: 300, maxWidth: '33%' }}>
        <FilterBar notSpecifiedValueLabel='By User: All' options={userFilterOptions} name='user' />
      </FilterContainerStyled>
      <FilterContainerStyled className='mt-4 sm:ml-4 sm:mt-0' style={{ width: 300, maxWidth: '33%' }}>
        <FilterBar notSpecifiedValueLabel='By Actions: All' options={filterByActionOptions} name='activityType' />
      </FilterContainerStyled>
    </div>
  );
};

export default React.memo(TransactionLogFilters);
