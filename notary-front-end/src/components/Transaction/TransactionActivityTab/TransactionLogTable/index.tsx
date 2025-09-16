import Table from 'components/Table';
import React from 'react';
import type { ITableProps } from 'types/table';
import { MobileTableType } from 'types/table';

import type { ITransactionActivityTableProps } from '../types';

const TransactionLogTable: React.FC<ITableProps<ITransactionActivityTableProps>> = (tableProps) => (
  <Table
    className='base-structure-wrapper'
    {...tableProps}
    mobileDesignType={MobileTableType.RESPONSIVE_TABLE}
    widthThreshold={575}
  />
);

export default React.memo(TransactionLogTable);
