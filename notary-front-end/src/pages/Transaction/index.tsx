import useTransactionRelatedProps from 'components/Transaction/hooks/useTransactionRelatedProps';
import TransactionTabs from 'components/Transaction/TransactionTabs';
import { useChatRoomData } from 'hooks/useMessagesRelatedProps';
import React, { useEffect } from 'react';
import type { ITransactionType } from 'types/services';

import TransactionTitle from './TransactionTitle';

const Transaction: React.FC = () => {
  const transactionProps = useTransactionRelatedProps();
  const {
    transactionData,
    transactionTypesData,
    userPermittedLocationsData,
    locationLoading,
    userDataLoading,
    transactionLoading,
    fetchNextPageLocationData,
    refetchTransactionData,
  } = transactionProps;

  const {
    subscribeToMessagesForUpdateChatRoom,
    chatRoomData,
    refetchChatRoomData,
    chatRoomLoading,
    totalUnreadMessages,
  } = useChatRoomData({
    transactionId: transactionProps.transactionId,
  });

  useEffect(() => {
    const unsubMessage = subscribeToMessagesForUpdateChatRoom();
    return () => {
      unsubMessage();
    };
  }, []);
  return (
    <div className='flex h-full max-h-full flex-col overflow-hidden'>
      <TransactionTitle
        transaction={transactionData}
        transactionTypesData={transactionTypesData}
        userPermittedLocations={userPermittedLocationsData}
        fetchNextPageLocationData={fetchNextPageLocationData}
      />
      <div className='flex flex-1 items-stretch overflow-hidden'>
        <TransactionTabs
          transaction={transactionData}
          isLocationLoading={locationLoading}
          isUserLoading={userDataLoading}
          userPermittedLocationsData={userPermittedLocationsData}
          transactionTypes={transactionTypesData as ITransactionType[]}
          chatRoomData={chatRoomData}
          isChatRoomLoading={chatRoomLoading}
          totalUnreadMessages={totalUnreadMessages}
          isTransactionLoading={transactionLoading}
          refetchTransaction={refetchTransactionData}
          fetchNextPageLocationData={fetchNextPageLocationData}
          refetchChatRoomData={refetchChatRoomData}
        />
      </div>
    </div>
  );
};

export default React.memo(Transaction);
