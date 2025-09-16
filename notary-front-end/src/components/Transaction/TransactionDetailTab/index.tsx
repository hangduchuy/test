import CircularProgress from 'components/CircularProgress';
import useWindowSize from 'hooks/useWindowSize';
import PageNotFound from 'pages/Errors/PageNotFound';
import React, { useState } from 'react';
import { useHistory, useParams } from 'react-router';
import type { GeneralFunction } from 'types/common';
import type { ILocation } from 'types/location';
import type { ITransactionType } from 'types/services';
import type { ICommonTransactionTabProps, ITransaction } from 'types/transaction';

import CloneTransactionModal from './CloneTransactionModal';
import TransactionDetail from './TransactionDetail';
import TransactionDetailMobile from './TransactionForm';

type TransactionDetailTabProp = ICommonTransactionTabProps & {
  locations?: ILocation[];
  transactionTypes?: ITransactionType[];
  isTransactionLoading?: boolean;
  isUserLoading?: boolean;
  fetchNextPageLocationData?: GeneralFunction;
};

const TransactionDetailTab: React.FC<TransactionDetailTabProp> = ({
  locations,
  isTransactionLoading,
  transactionTypes,
  transaction,
  isUserLoading,
  refetchTransaction,
  refetchChatRoomData,
  fetchNextPageLocationData,
}) => {
  const [cloneModalVisible, setModalVisible] = useState(false);
  const [cloneTransactionId, setCloneTransactionId] = useState<string>();

  const history = useHistory();
  const params: Record<string, string> = useParams();
  const { isMobile } = useWindowSize(1400);

  const transactionIdFromParams = params?.id;
  const transactionId = transactionIdFromParams || cloneTransactionId || history.location.state || '';
  const isLoading = !transactionId ? false : isTransactionLoading;

  const closeCloneTransactionModal = () => {
    setModalVisible(false);
  };
  const onCloneClick = (transId: string) => {
    setCloneTransactionId(transId);
    closeCloneTransactionModal();
  };

  const refetchDataWhenTransactionUpdate = () => {
    refetchChatRoomData?.();
    refetchTransaction?.();
  };

  if (!transaction) {
    if (!transactionId) {
      return <PageNotFound />;
    }

    if (isLoading || isUserLoading) {
      return <CircularProgress />;
    }
  }

  return (
    <>
      <CloneTransactionModal
        onCloneClick={onCloneClick}
        onClose={closeCloneTransactionModal}
        visible={cloneModalVisible}
      />
      <div className='transaction-content-wrapper h-full sm:overflow-y-auto'>
        {isMobile ? (
          <TransactionDetailMobile
            data={transaction as unknown as ITransaction}
            transactionTypesData={transactionTypes}
            refetchTransactionData={refetchDataWhenTransactionUpdate}
            transactionTypeLoading={isUserLoading}
            userPermittedLocationsData={locations}
            fetchNextPageLocationData={fetchNextPageLocationData}
          />
        ) : (
          <TransactionDetail transaction={transaction} refetchTransaction={refetchDataWhenTransactionUpdate} />
        )}
        {/* {!isTransactionEditable && (
          <TransactionDetailOnly
            showSubmitButton={role !== RoleEnum.ADMIN && transactionData?.status === TransactionStatusEnum.MATCHED}
            refetchTransactionData={refetch}
            data={transactionData}
          />
        )} */}
      </div>
    </>
  );
};

export default React.memo(TransactionDetailTab);
