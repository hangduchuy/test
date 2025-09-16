import { Row } from 'antd';
import Table from 'components/Table';
import ROUTES from 'constants/route';
import useWindowSize from 'hooks/useWindowSize';
import React from 'react';
import { useHistory } from 'react-router';
import type { GeneralFunction } from 'types/common';
import type { ITableProps } from 'types/table';
import { MobileTableType } from 'types/table';
import { getLink } from 'utils';

import NestedAppointments from './NestedAppointments';
import type { ITransactionListTableProps } from './types';

// const DESIGN_TYPES = {
//   GRID: 'grid',
//   TABLE: 'table',
// };
// const CURRENT_DESIGN = DESIGN_TYPES.TABLE;

const TransactionList: React.FC<
  ITableProps<ITransactionListTableProps> & { refetchTransactionList?: GeneralFunction }
> = (tableProps) => {
  const history = useHistory();

  const onRowClick = (transactionId: string) => {
    history.push(getLink(ROUTES.TRANSACTION_DETAIL, { id: transactionId }));
  };

  const mobileThreshold = 768;
  const { isMobile } = useWindowSize(mobileThreshold);

  return (
    <Row style={{ width: '100%', margin: 0, height: '100%', padding: isMobile ? 16 : undefined }}>
      <Table
        {...tableProps}
        expandable={{
          expandedRowRender: (transaction: ITransactionListTableProps) => (
            <NestedAppointments transactionId={transaction.key} />
          ),
        }}
        onRow={(record) => ({
          onClick: () => {
            onRowClick(record.key);
          },
        })}
        widthThreshold={mobileThreshold}
        className='gx-table-responsive gx-custom-table'
        mobileDesignType={MobileTableType.RESPONSIVE_TABLE}
      />
    </Row>
  );
};
export default React.memo(TransactionList);
