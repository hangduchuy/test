import Table from 'components/Table';
import ROUTES from 'constants/route';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import get from 'lodash/get';
import React from 'react';
import { useHistory } from 'react-router';
import type { ITableProps } from 'types/table';
import { MobileTableType } from 'types/table';
import { RoleEnum } from 'types/user';
import { getLink } from 'utils';

const AppointmentTable: React.FC<ITableProps<any>> = (tableProps) => {
  const history = useHistory();
  const { role } = useCurrentLoggedInUser();
  const isNotary = role === RoleEnum.NOTARY;
  return (
    <Table
      onRow={(record) => ({
        onClick: () => {
          if (!isNotary) {
            history.push({
              pathname: getLink(ROUTES.TRANSACTION_DETAIL, { id: get(record, 'appointment.transaction.id') }),
            });
          }
          // setActiveUserId(record.key);
          // setDrawerVisibility(true);
        },
      })}
      className='gx-table-responsive'
      {...tableProps}
      mobileDesignType={MobileTableType.RESPONSIVE_TABLE}
    />
  );
};

export default React.memo(AppointmentTable);
