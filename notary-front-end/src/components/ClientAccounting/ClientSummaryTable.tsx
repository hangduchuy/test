import { Avatar } from 'antd';
import type { ColumnsType } from 'antd/lib/table';
import Table from 'components/Table';
import deviceSizes from 'constants/deviceSizes';
import ROUTES from 'constants/route';
import { useTableGetCompanyByInvoice } from 'hooks/apollo/queries/Accounting/useGetCompanyByInvoice';
import React from 'react';
import { useHistory } from 'react-router';
import type { ISummaryTableProps } from 'types/accounting';
import type { ICompany } from 'types/company';
import { MobileTableType } from 'types/table';
import { getDefaultAvatarUrl, getLink } from 'utils';

const ClientSummaryTable: React.FC<ISummaryTableProps> = ({ active }) => {
  const history = useHistory();
  const clientSummaryColumns: ColumnsType<any> = [
    {
      title: 'Company',
      dataIndex: 'name',
      render: (company: { name: string; avatar: string }) => (
        <div>
          <div className='gx-d-flex gx-align-items-center'>
            <Avatar style={{ minWidth: 32 }} src={company.avatar} className='gx-mr-2' />
            <div>
              <div style={{ flex: '1' }} className='gx-font-weight-medium'>
                {company.name}
              </div>
              {/* <div style={{ color: '#8C8C8C' }}>{user.email}</div>
              <div style={{ color: '#8C8C8C' }}>{user.company || 'No Company'}</div> */}
            </div>
          </div>
        </div>
      ),
      // sorter: (a: ITransactionListTableProps, b: ITransactionListTableProps) => a.reference.localeCompare(b.reference),
      width: '40%',
      sorter: true,
    },
    {
      title: 'Appointments',
      dataIndex: 'appointmentCount',
      // render: (appointments: number) => <div>{appointments}</div>,
      width: '30%',
      sorter: true,
    },
    {
      title: 'Total',
      dataIndex: 'total',
      render: (total: number) => <div style={{ color: '#038FDE' }}> ${total || 0}</div>,
      sorter: true,
    },
    {
      title: 'Balance',
      dataIndex: 'balance',
      render: (balance: number) => <div style={{ color: '#038FDE' }}>${balance || 0}</div>,
      sorter: true,
    },
  ];

  const dataMapper = (company: ICompany) => ({
    key: company.id,
    ...company,
    // due to sorter, use "name" instead of company
    name: {
      name: company.name,
      avatar: company.avatar?.thumbnailPipeFrom || getDefaultAvatarUrl(company.name?.[0]),
    },
  });

  const tableProps = useTableGetCompanyByInvoice({
    columns: clientSummaryColumns,
    dataMapper,
    queryProps: {
      skip: !active,
    },
  });

  return (
    <Table
      {...tableProps}
      mobileDesignType={MobileTableType.RESPONSIVE_TABLE}
      responsiveFullBordered
      widthThreshold={deviceSizes.numbers.sm}
      onRow={(record: any) => ({
        onClick: () => {
          history.push(getLink(ROUTES.ACCOUNTING_DETAIL, { type: 'company', id: record.key }));
        },
      })}
    />
  );
};

export default React.memo(ClientSummaryTable);
