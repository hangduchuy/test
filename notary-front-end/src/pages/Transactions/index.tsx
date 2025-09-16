/* eslint-disable no-nested-ternary */
import { notification, Tooltip } from 'antd';
import BaseStructure from 'components/BaseStructure';
import AvatarGroup from 'components/common/AvatarGroup';
import DefaultModal from 'components/common/DefaultModal';
import IconComponent from 'components/common/IconComponent';
import SearchBarSuggestion from 'components/common/SearchBarSuggestion';
import PageWithTableContainer from 'components/PageWithTableContainer/PageWithTableContainer';
import ClientAssignTable from 'components/Transaction/ClientAssignTable';
import CloneTransactionButton from 'components/Transaction/CloneTransactionButton';
import CreateTransactionButtonWithTransactionModal from 'components/Transaction/CreateTransactionButtonWithTransactionModal';
import SearchAndFilterBar from 'components/Transaction/SearchAndFilterBar';
import { TextOnlyButtonStyled } from 'components/Transaction/styled';
import TransactionList from 'components/Transaction/TransactionList';
import type { ITransactionListTableProps, ITransactionTable } from 'components/Transaction/TransactionList/types';
import deviceSizes from 'constants/deviceSizes';
import { NOTIFY } from 'constants/notify';
import ROUTES from 'constants/route';
import { useManyGetCompanyLocation } from 'hooks/apollo/queries/Transactions/useGetCompanyLocation';
import { useTableGetTransactions } from 'hooks/apollo/queries/Transactions/useGetTransactions';
import { useRoutesDisplayValues } from 'hooks/useRoutesDisplayValues';
import React, { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { useHistory, useLocation } from 'react-router';
import type { INotification } from 'redux/notification/types';
import { SearchScopeEnum } from 'redux/search/types';
import UserSelectors from 'redux/user/user.selectors';
import {
  CompanyRoleType,
  RoleType,
  TransactionStatusEnum,
  useGetClientForTransactionsPageQuery,
} from 'services/graphql/_generated_/hooks-types';
import type { ILocation } from 'types/location';
import type { CustomColumnsType } from 'types/table';
import { fastGetDefaultAvatarUrl, formatCurrency, formatListNames, getFullName, getStatusColor } from 'utils';
import { checkRealtimeUpdate, notifyEvent } from 'utils/realtimeUpdate';

import { RefNoStyled } from './styled';

const Transactions: React.FC = () => {
  const [selectedTransactionId, setSelectedTransactionId] = useState<string>();
  const { id: currentUserId } = useSelector(UserSelectors.selectUser);

  const { state } = useLocation();
  const history = useHistory();

  const { data, loading: userLoading } = useGetClientForTransactionsPageQuery({
    variables: {
      id: currentUserId,
    },
  });
  const { role, id, companyRole, mainLocation, usersLocations } = data?.findOneUserEntity || {};
  const isAdmin = role === RoleType.ADMIN;
  const isClient = role === RoleType.CLIENT;
  const isCompanyAdmin = companyRole === CompanyRoleType.ADMIN;

  const { content: locationData, loading: locationLoading } = useManyGetCompanyLocation<ILocation>({
    variables: {
      pagination: { take: 50 },
    },
    skip: !isCompanyAdmin,
  });

  const locations = isCompanyAdmin ? locationData : usersLocations?.map((userLocation) => userLocation.location);

  const originalColumns: CustomColumnsType<ITransactionListTableProps> = useMemo(
    () => [
      {
        title: 'Ref. No.',
        dataIndex: 'reference',
        sorter: true,
        render: (text: string, record: ITransactionListTableProps) => (
          <div>
            <RefNoStyled>{text}</RefNoStyled>
            {record.status === TransactionStatusEnum.CANCELLED && !isAdmin && (
              <CloneTransactionButton cloneTransactionId={record.key} />
            )}
          </div>
        ),
      },
      {
        title: 'Description',
        dataIndex: 'description',
        render: (text: string) => (
          <div>
            <span>{text}</span>
          </div>
        ),
      },
      {
        title: '# Appts',
        dataIndex: 'appointmentCount',
        // sorter: true,
        render: (appointmentCount: number) => <div className='sm:pl-3'>{appointmentCount}</div>,
      },
      {
        title: 'Fee',
        dataIndex: 'fee',
        sorter: true,
      },
      {
        title: 'Created By',
        dataIndex: 'createdBy',
        sorter: true,
      },
      {
        title: 'Assigned To',
        dataIndex: 'assigners',
        sorter: false,
        render: (assigners: ITransactionTable['assigners'], record: ITransactionListTableProps) => {
          const renderAssigners = () => {
            if (assigners.length > 1) {
              return (
                <Tooltip title={formatListNames(assigners.map((assigner) => getFullName(assigner)))} placement='top'>
                  <div>
                    <AvatarGroup
                      sources={[...assigners]
                        .sort((firstAssigner, secondAssigner) =>
                          getFullName(firstAssigner).localeCompare(getFullName(secondAssigner)),
                        )
                        .map((assigner) => fastGetDefaultAvatarUrl(assigner))}
                    />
                  </div>
                </Tooltip>
              );
            }
            if (assigners.length === 1) {
              return <div>{getFullName(assigners[0])}</div>;
            }
            return <div>None</div>;
          };
          return (
            <div className='gx-d-flex gx-align-items-center'>
              {renderAssigners()}
              {isClient && (
                <TextOnlyButtonStyled
                  className='gx-ml-2 assign-client-button'
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedTransactionId(record.key);
                  }}>
                  <Tooltip title='Assign Transaction'>
                    <IconComponent color='#038fde' name='ckeditor' />
                  </Tooltip>
                </TextOnlyButtonStyled>
              )}
            </div>
          );
        },
      },
      {
        title: 'Status',
        dataIndex: 'status',
        sorter: true,
        render: (text: TransactionStatusEnum) => <span style={{ color: getStatusColor(text) }}>{text}</span>,
        // filters: [
        //   { text: USER_STATUS.ACTIVE, value: USER_STATUS.ACTIVE },
        //   { text: USER_STATUS.SENT, value: USER_STATUS.SENT },
        //   { text: USER_STATUS.DISABLED, value: USER_STATUS.DISABLED },
        // ],
      },
    ],
    [id, role, companyRole],
  );

  // const mobileConfig: IMobileTableConfig<ITransactionListTableProps> = useMemo(
  //   () => ({
  //     grid: [
  //       ['reference', 'fee', 'appointments'],
  //       ['createdBy', { value: 'description', span: undefined, flex: 'auto' }],
  //       [{ value: 'status', span: undefined, flex: 'auto' }],
  //     ],
  //   }),
  //   [role],
  // );

  // Main Row Transaction Table
  const dataMapper = React.useCallback((transaction: ITransactionTable): ITransactionListTableProps => {
    const fee = transaction.clientFee;
    let feeValue = 'Not Set';
    if (fee === 0) {
      feeValue = '——';
    } else if (fee) {
      feeValue = formatCurrency(fee);
    }

    const assignedUsers = transaction.assigners;
    const creator = transaction.createdBy;
    const createdBy = getFullName(creator) || 'None';

    return {
      createdBy,
      reference: transaction.reference,
      description: transaction.description,
      appointmentCount: transaction.appointmentCount,
      key: transaction.id,
      fee: feeValue,
      assigners: assignedUsers || [],
      status: transaction.status,
    };
  }, []);

  const { refetch: refetchTransactions, ...tableProps } = useTableGetTransactions<
    ITransactionTable,
    ITransactionListTableProps
  >({
    columns: originalColumns,
    dataMapper,
    mapQueryToVariables: (queryObject) => ({
      query: queryObject?.query,
      withoutNotary: queryObject?.withoutNotary,
      locationIds: mainLocation?.id && isClient ? mainLocation.id : undefined,
      onlyMine: queryObject?.onlyMine,
    }),
  });

  // change main location = change table data query => refetch data
  useEffect(() => {
    if (isClient) {
      refetchTransactions();
    }
  }, [mainLocation]);

  const refetchTransactionListWithUserId = () => {
    refetchTransactions();
  };

  useEffect(() => {
    if (state) {
      history.replace({ ...history.location, state: undefined });
    }
  }, []);

  useEffect(() => {
    if (state === `transaction-created`) {
      refetchTransactions();
      notification.success({
        message: 'Transaction created successfully!',
        duration: 2,
      });
    } else if (state === `transaction-edited`) {
      refetchTransactions();
      notification.success({
        message: 'Transaction edited successfully!',
        duration: 2,
      });
    }
  }, [state]);

  const routeDisplayValue = useRoutesDisplayValues()[ROUTES.TRANSACTIONS];

  const handleSubscribeNotify = (subData: { newNotification: INotification }) => {
    if (checkRealtimeUpdate(subData.newNotification.subType)) {
      refetchTransactions();
    }
  };

  useEffect(() => {
    notifyEvent.addListener(NOTIFY.NEW, handleSubscribeNotify);
    return () => {
      notifyEvent.removeListener(NOTIFY.NEW, handleSubscribeNotify);
    };
  }, []);

  const closeAssignTransactionModal = () => {
    setSelectedTransactionId(undefined);
  };

  const onAssignTransactionSuccess = () => {
    refetchTransactions();
  };

  return (
    <>
      <DefaultModal
        props={{
          width: 800,
          style: { maxWidth: '100%', padding: 0 },
          visible: !!selectedTransactionId,
          title: 'Assign Transaction',
          onCancel: closeAssignTransactionModal,
        }}>
        <ClientAssignTable transactionId={selectedTransactionId} callbackOnAssignSuccess={onAssignTransactionSuccess} />
      </DefaultModal>
      <BaseStructure
        mobileThreshold={575}
        header={routeDisplayValue.text}
        headerIconName={routeDisplayValue.iconClass}
        headerButton={
          isAdmin ? undefined : (
            <CreateTransactionButtonWithTransactionModal
              loading={userLoading || locationLoading}
              locations={locations}
            />
          )
        }
        headerSide={
          <div className='gx-d-inline-block w-full' style={{ maxWidth: 400 }}>
            <SearchBarSuggestion
              placeholder='Search by Refs, Descriptions, Signatories'
              entities={[SearchScopeEnum.TRANSACTION]}
            />
          </div>
        }
        headerStyle={{ flexWrap: 'wrap' }}
        headerBelow={<SearchAndFilterBar locations={locations} />}>
        <PageWithTableContainer>
          <TransactionList
            {...tableProps}
            // mobileConfig={mobileConfig}
            widthThreshold={deviceSizes.numbers.sm}
            refetchTransactionList={refetchTransactionListWithUserId}
          />
        </PageWithTableContainer>
      </BaseStructure>
    </>
  );
};

export default React.memo(Transactions);
