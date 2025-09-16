import { useMutation } from '@apollo/client';
import type { ColumnsType } from 'antd/lib/table';
import ButtonWithSpinner from 'components/common/ButtonWithSpinner';
import Table from 'components/Table';
import { TableContainerStyled } from 'components/User/UsersList/styled';
import deviceSizes from 'constants/deviceSizes';
import { ERRORS } from 'constants/notify';
import { useTableGetTransactionAssigners } from 'hooks/apollo/queries/Transactions/useGetTransactionAssigners';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import useWindowSize from 'hooks/useWindowSize';
import React, { useCallback, useEffect, useState } from 'react';
import { ASSIGN_TRANSACTION, REMOVE_ASSIGN_TRANSACTION } from 'services/graphql/mutations/transactions';
import type { GeneralFunction } from 'types/common';
import { MobileTableType } from 'types/table';
import type { IUser } from 'types/user';
import { CompanyRoleEnum, RoleEnum, UserStatusEnum } from 'types/user';
import type { TableDataProps } from 'types/UserTable';
import { defaultNotification } from 'utils';

import ClientSearchBar from './ClientSearchBar';

const NULL_RENDER = '--';

const ClientAssignTable: React.FC<{ transactionId?: string; callbackOnAssignSuccess?: GeneralFunction }> = ({
  transactionId,
  callbackOnAssignSuccess,
}) => {
  const [searchValue, setSearchValue] = useState('');
  const currentUserMainLocation = useCurrentLoggedInUser()?.mainLocation;
  const dataMapper = useCallback(
    (u: IUser): TableDataProps & { user: { id: string; isAssignedTransaction: boolean } } => ({
      ...u,
      key: u.id,
      user: { id: u.id, isAssignedTransaction: !!u.isAssignedTransaction },
      status: u.status,
      companyRole: u.companyRole || CompanyRoleEnum.REGULAR,
    }),
    [],
  );

  const [assignTransaction, { loading: assignLoading }] = useMutation(ASSIGN_TRANSACTION);

  const onAssignUserClick = useCallback(
    async (userId: string) => {
      try {
        await assignTransaction({
          variables: {
            transaction: transactionId,
            assigner: userId,
          },
        });

        defaultNotification({ success: 'Assign transaction successfully!' });
        // eslint-disable-next-line @typescript-eslint/no-use-before-define
        refetch?.();
        callbackOnAssignSuccess?.();
      } catch (err) {
        defaultNotification({ failure: ERRORS.DEFAULT_MUTATION_ERROR });
      }
    },
    [transactionId],
  );

  const [removeAssignTransaction, { loading: removeAssignLoading }] = useMutation(REMOVE_ASSIGN_TRANSACTION);

  const onRemoveAssignUserClick = useCallback(async (userId: string) => {
    try {
      await removeAssignTransaction({
        variables: {
          transaction: transactionId,
          assigner: userId,
        },
      });
      defaultNotification({ success: 'Remove transaction assignment successfully!' });
      // eslint-disable-next-line @typescript-eslint/no-use-before-define
      refetch?.();
      callbackOnAssignSuccess?.();
    } catch (err) {
      defaultNotification({ failure: ERRORS.DEFAULT_MUTATION_ERROR });
    }
  }, []);

  const originalColumns: ColumnsType<TableDataProps> = [
    {
      title: 'First Name',
      dataIndex: 'firstName',
      sorter: true,
      render: (text: string) => <span className='gx-font-weight-medium'>{text || NULL_RENDER}</span>,
    },
    {
      title: 'Last Name',
      dataIndex: 'lastName',
      sorter: true,
      render: (text: string) => <span className='gx-font-weight-medium'>{text || NULL_RENDER}</span>,
    },
    {
      title: 'Email',
      dataIndex: 'email',
      sorter: true,
      render: (text: string) => <span className='break-all'>{text || NULL_RENDER}</span>,
    },
    {
      title: '',
      dataIndex: 'user',
      render: ({ id, isAssignedTransaction }) => (
        <div className='w-full justify-center md:w-auto md:justify-items-start'>
          {isAssignedTransaction ? (
            <ButtonWithSpinner
              buttonType='text'
              width='100%'
              color='#ff3030'
              spinnerColor='#ff3030'
              isLoading={removeAssignLoading}
              onClick={() => {
                onRemoveAssignUserClick(id);
              }}>
              Remove
            </ButtonWithSpinner>
          ) : (
            <ButtonWithSpinner
              buttonType='text'
              width='100%'
              color='#038fde'
              spinnerColor='#038fde'
              isLoading={assignLoading}
              onClick={() => {
                onAssignUserClick(id);
              }}>
              Assign
            </ButtonWithSpinner>
          )}
        </div>
      ),
    },
  ];

  const { refetch, ...tableProps } = useTableGetTransactionAssigners({
    columns: originalColumns,
    dataMapper,
    queryProps: {
      variables: {
        query: searchValue,
        status: UserStatusEnum.ACTIVE,
        role: RoleEnum.CLIENT,
        sortAssignedTransaction: transactionId || null,
        mainLocationIds: [currentUserMainLocation?.id],
      },
    },
    ignoreChangeUrl: true,
  });

  const { loading } = tableProps;

  const mobileThreshold = 575;
  const { isMobile } = useWindowSize(mobileThreshold);

  useEffect(() => {
    if (!!tableProps.dataSource && !loading) {
      refetch();
    }
  }, [searchValue]);

  const onSearch = (v: string) => {
    setSearchValue(v);
  };

  useEffect(() => {
    refetch?.();
  }, [searchValue]);

  if (!transactionId) return null;
  return (
    <div>
      <div className='gx-mb-2'>
        <ClientSearchBar onSearch={onSearch} ignoreURLParams={true} />
      </div>
      <TableContainerStyled
        style={{
          padding: isMobile ? 15 : 0,
        }}
        span={24}>
        <Table
          {...tableProps}
          mobileDesignType={MobileTableType.RESPONSIVE_TABLE}
          widthThreshold={deviceSizes.numbers.md}
          // onRow={(record) => ({
          //   onClick: () => {
          //     setActiveUserId(record.key);
          //     tableProps.changeSlideInState?.(true);
          //     saveCurrentScrollPos();
          //   },
          // })}
          className='gx-table-responsive table-users'
        />
      </TableContainerStyled>
    </div>
  );
};

export default ClientAssignTable;
