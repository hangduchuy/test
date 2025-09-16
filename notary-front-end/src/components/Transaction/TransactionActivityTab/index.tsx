import React from 'react';

import { useTransactionActivityTabProps } from './hooks';
import TransactionLogFilters from './TransactionLogFilters';
import TransactionLogTable from './TransactionLogTable';

const TransactionActivityTab: React.FC<{
  isActive?: boolean;
}> = ({ isActive }) => {
  const { tableProps, ...rest } = useTransactionActivityTabProps(isActive);
  return (
    <div className='flex h-full flex-col'>
      <TransactionLogFilters {...rest} />
      <div className='flex-1 overflow-y-auto'>
        <TransactionLogTable {...tableProps} />
      </div>
    </div>
  );
};

export default React.memo(TransactionActivityTab);
