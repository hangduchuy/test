import { Tabs } from 'antd';
import DefaultAvatar from 'components/common/DefaultAvatar';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import { useQueryParamsAsKeyValuePair } from 'hooks/useQueryParams';
import React, { useMemo } from 'react';
import { useHistory } from 'react-router';
import { AppointmentDocumentStatus } from 'services/graphql/_generated_/hooks-types';
import type { ITransactionTabsProps } from 'types/transaction';
import { RoleEnum } from 'types/user';
import { getNewQueryString } from 'utils';

import TransactionActivityTab from '../TransactionActivityTab';
import TransactionDetailTab from '../TransactionDetailTab';
import TransactionMessageTab from '../TransactionMessageTab';
import { checkUserIsInChatRoom } from '../TransactionMessageTab/hooks';
import TransactionScannedDocsTab from '../TransactionScannedDocsTab';

const { TabPane } = Tabs;
const TransactionTabs: React.FC<ITransactionTabsProps> = ({
  transaction,
  chatRoomData,
  isChatRoomLoading,
  userPermittedLocationsData,
  isTransactionLoading,
  transactionTypes,
  isUserLoading,
  refetchTransaction,
  refetchChatRoomData,
  fetchNextPageLocationData,
}) => {
  const history = useHistory();
  const { location } = history;
  const queryObject = useQueryParamsAsKeyValuePair();
  const tab = queryObject?.tab;
  const { id: userId, role } = useCurrentLoggedInUser();
  const isClient = role === RoleEnum.CLIENT;

  const unreadMessageCount = useMemo(() => {
    if (!chatRoomData) {
      return 0;
    }
    return chatRoomData.reduce((acc, chatRoom) => {
      const unreadChatRoom = checkUserIsInChatRoom(userId, chatRoom) ? chatRoom.unreadMessagesCount || 0 : 0;
      return acc + unreadChatRoom;
    }, 0);
  }, [chatRoomData]);

  const scannedDocsCount = useMemo(() => {
    if (!transaction?.appointments?.length) {
      return 0;
    }
    return transaction.appointments.reduce((acc, appointment) => {
      if (isClient && appointment.documentStatus === AppointmentDocumentStatus.UPLOADED) {
        return acc;
      }
      return acc + (appointment.scannedFiles?.length || 0);
    }, 0);
  }, [transaction, isClient]);

  const clientOnlyTabPane = [{ name: 'Activity Log', content: <TransactionActivityTab isActive={true} /> }];

  const TabPanes = [
    {
      name: 'Details',
      content: (
        <TransactionDetailTab
          transaction={transaction}
          locations={userPermittedLocationsData}
          isTransactionLoading={isTransactionLoading}
          transactionTypes={transactionTypes}
          isUserLoading={isUserLoading}
          refetchTransaction={refetchTransaction}
          refetchChatRoomData={refetchChatRoomData}
          fetchNextPageLocationData={fetchNextPageLocationData}
        />
      ),
    },
    {
      name: (
        <div className='flex items-center'>
          <div className='mr-2'>Messages</div>
          {unreadMessageCount > 0 && <DefaultAvatar bgColor='red'>{unreadMessageCount}</DefaultAvatar>}
        </div>
      ),
      content: (
        <TransactionMessageTab
          transaction={transaction}
          chatRoomData={chatRoomData}
          isChatRoomLoading={isChatRoomLoading}
        />
      ),
    },
    ...clientOnlyTabPane,
    {
      name: (
        <div className='flex items-center'>
          <div className='mr-2'>Returned Documents</div>
          {scannedDocsCount > 0 && <DefaultAvatar bgColor='red'>{scannedDocsCount}</DefaultAvatar>}
        </div>
      ),
      content: <TransactionScannedDocsTab transaction={transaction} />,
    },
  ];

  return (
    <Tabs
      className='h-full-ant-tab w-full'
      tabBarStyle={{ paddingLeft: 28, marginBottom: 0 }}
      defaultActiveKey={tab || '0'}
      onChange={(key) => {
        const queryString = getNewQueryString(location.search, { tab: key });
        history.push({
          pathname: location.pathname,
          search: queryString,
        });
      }}>
      {TabPanes.map((tabPane, index) => (
        <TabPane tab={tabPane.name} key={+index}>
          {tabPane.content}
        </TabPane>
      ))}
    </Tabs>
  );
};

export default React.memo(TransactionTabs);
