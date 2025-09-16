import { Button } from 'antd';
import ButtonWithSpinner from 'components/common/ButtonWithSpinner';
import { EditIcon } from 'components/SvgIcons';
import { ArrowIcon } from 'components/SvgIcons/ArrowIcon';
import TransactionModal from 'components/Transaction/TransactionDetailTab/TransactionForm/TransactionModal';
import type { ITransactionForTransactionDetail } from 'components/Transaction/types';
import ROUTES from 'constants/route';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import React, { useState } from 'react';
import { useHistory } from 'react-router';
import type { ITransactionTypeByClientCompanyFragment } from 'services/graphql/_generated_/hooks-types';
import type { GeneralFunction } from 'types/common';
import type { ITransactionModalLocation } from 'types/location';
import { RoleEnum } from 'types/user';

const TransactionTitle: React.FC<{
  transactionTypesData?: ITransactionTypeByClientCompanyFragment[];
  transaction?: ITransactionForTransactionDetail;
  userPermittedLocations?: ITransactionModalLocation[];
  fetchNextPageLocationData?: GeneralFunction;
}> = ({ transaction, transactionTypesData, userPermittedLocations, fetchNextPageLocationData }) => {
  const [isShowEditModal, setIsShowEditModal] = useState<boolean>(false);
  const { role: userRole, id: userId } = useCurrentLoggedInUser();
  const history = useHistory();

  const userTransactionType = transactionTypesData?.find(
    (transactionTypeItem) => transactionTypeItem.id === transaction?.transactionType.id,
  );
  const transactionType = userTransactionType || transaction?.transactionType;

  const isClient = userRole === RoleEnum.CLIENT;
  const isCreator = transaction?.createdBy.id === userId;
  const isAssigner = transaction?.assigners.some((assigner) => assigner.id === userId);
  const isEditAbleUser = isCreator || isAssigner;
  const isClientRelatedToTransaction = isClient && isEditAbleUser;
  return (
    <div className='border-border_color flex items-center gap-4 border-b px-2 py-4 md:px-6 md:py-4'>
      <TransactionModal
        closeForm={() => {
          setIsShowEditModal(false);
        }}
        visible={isShowEditModal}
        selectedTransactionType={transactionType}
        transactionTypes={transactionTypesData}
        transaction={transaction}
        locations={userPermittedLocations}
        fetchNextPageLocationData={fetchNextPageLocationData}
      />
      <ButtonWithSpinner
        buttonType='text'
        onClick={() => {
          if (history.action !== 'POP') {
            history.goBack();
          } else {
            history.push(ROUTES.TRANSACTIONS);
          }
        }}
        className='!m-0 !p-0'
        height='auto'
        width='auto'>
        <div className='hover:text-primary-color flex items-center'>
          <ArrowIcon size={20} color='#038fde' />
          <div className='ml-3 text-lg'>Transaction {transaction?.reference && `#${transaction.reference}`}</div>
        </div>
      </ButtonWithSpinner>
      {isClientRelatedToTransaction && (
        <Button
          className='!border-primary-color !m-0 !flex items-center gap-1 hover:opacity-70'
          onClick={() => {
            setIsShowEditModal(true);
          }}>
          <EditIcon size={14} color='#038fde' />
          <span className='text-primary-color'>Edit</span>
        </Button>
      )}
      {isClient && transaction && (
        <div className='hidden cursor-default sm:block'>
          <span className='text-label-color mr-1'>Payment Status: </span>
          {transaction.isPaid ? (
            <span className='text-active-color'> Paid</span>
          ) : (
            <span className='text-red-600'>Unpaid</span>
          )}
        </div>
      )}
    </div>
  );
};

export default React.memo(TransactionTitle);
