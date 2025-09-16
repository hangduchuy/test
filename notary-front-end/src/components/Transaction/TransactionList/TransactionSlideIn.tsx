import { useMutation } from '@apollo/client';
import CloneTransactionButton from 'components/Transaction/CloneTransactionButton';
import { DetailFormContainerStyled } from 'components/Transaction/styled';
import TransactionForm from 'components/Transaction/TransactionDetailTab/TransactionForm';
import React, { useState } from 'react';
import SweetAlert from 'react-bootstrap-sweetalert';
import { TransactionStatusEnum } from 'services/graphql/_generated_/hooks-types';
import { UPDATE_TRANSACTION } from 'services/graphql/mutations/transactions';
import type { GeneralFunction } from 'types/common';
import type { ITransactionType } from 'types/services';
import type { ITransaction } from 'types/transaction';
import { defaultNotification } from 'utils';

import { SlideInStyled, TitleContainerStyled, TitleLeftSideContainerStyled, TitleTextContainerStyled } from './styled';

const TransactionSlideIn: React.FC<{
  activeTransaction?: ITransaction;
  closeDrawer: GeneralFunction;
  transactionTypesData?: ITransactionType[];
  refetchTransactionData?: GeneralFunction;
}> = ({ activeTransaction, closeDrawer, transactionTypesData, refetchTransactionData }) => {
  const [cancelWarningModalVisible, setModalVisible] = useState(false);

  const [updateTransaction] = useMutation(UPDATE_TRANSACTION);

  const closeWarningModal = () => {
    setModalVisible(false);
  };

  const onTransactionCancelConfirm = async () => {
    // call api to cancel transaction here
    closeWarningModal();
    try {
      await updateTransaction({
        variables: {
          filter: {
            id: activeTransaction?.id,
          },
          updatedDoc: {
            status: TransactionStatusEnum.CANCELLED,
          },
        },
      });
      defaultNotification({ success: 'Cancel Transaction successfully!' });
    } catch (err) {
      console.log('ERROR', err);
      defaultNotification({ failure: 'Cancel Transaction failed! Please try again.' });
    }
  };

  return (
    <>
      <SweetAlert
        show={cancelWarningModalVisible}
        warning
        title='Cancel Transaction'
        confirmBtnText='Confirm'
        onConfirm={onTransactionCancelConfirm}
        onCancel={closeWarningModal}
        showCancel
        reverseButtons>
        Are you sure you want to cancel this transaction? This process is irreversible!
      </SweetAlert>
      <SlideInStyled
        onClose={closeDrawer}
        borderedTitle
        title={
          <TitleContainerStyled>
            <TitleLeftSideContainerStyled>
              <TitleTextContainerStyled>
                <span className='ant-drawer-title' style={{ color: 'inherit' }}>
                  Ref No. {activeTransaction?.reference}
                </span>
                <span className='gx-fs-md gx-font-weight-normal gx-mt-1'>{activeTransaction?.description}</span>
              </TitleTextContainerStyled>
              {activeTransaction?.status === TransactionStatusEnum.CANCELLED && (
                <div className='gx-flex-row gx-align-items-center' style={{ minWidth: 50 }}>
                  <CloneTransactionButton cloneTransaction={activeTransaction} />
                </div>
              )}
            </TitleLeftSideContainerStyled>
            {/* {activeTransaction?.status !== TransactionStatusEnum.CANCELLED && (
              <SlideInTitleButtonsContainerStyled>
                <TitleButtonContainerStyled>
                  <ButtonWithSpinner
                    width='70px'
                    buttonType='primary'
                    onClick={onSaveTransaction}
                    className='gx-m-0'
                    isLoading={submitLoading}>
                    Save
                  </ButtonWithSpinner>
                </TitleButtonContainerStyled>
                {role === RoleEnum.ADMIN && (
                  <TitleButtonContainerStyled>
                    <ButtonWithSpinner
                      width='160px'
                      buttonType='text'
                      onClick={onCancelClick}
                      color='red'
                      className='gx-m-0'
                      spinnerColor='lightgrey'
                      isLoading={submitLoading}>
                      Cancel Transaction
                    </ButtonWithSpinner>
                  </TitleButtonContainerStyled>
                )}
              </SlideInTitleButtonsContainerStyled>
            )} */}
          </TitleContainerStyled>
        }>
        <DetailFormContainerStyled>
          <TransactionForm
            transactionTypesData={transactionTypesData}
            data={activeTransaction}
            refetchTransactionData={refetchTransactionData}
          />
        </DetailFormContainerStyled>
      </SlideInStyled>
    </>
  );
};

export default React.memo(TransactionSlideIn);
