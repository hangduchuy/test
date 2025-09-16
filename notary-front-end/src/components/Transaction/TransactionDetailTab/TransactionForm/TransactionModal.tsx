import DefaultModal from 'components/common/DefaultModal';
import EditTransactionForm from 'components/TransactionForm/EditTransactionForm';
import type { IEditTransactionFormProps } from 'components/TransactionForm/types';
import breakpoints from 'constants/breakpoints';
import React from 'react';

interface ITransactionModalProps extends IEditTransactionFormProps {
  visible?: boolean;
}

const TransactionModal: React.FC<ITransactionModalProps> = ({
  closeForm,
  visible,
  transaction,
  transactionTypes,
  selectedTransactionType,
  locations,
  fetchNextPageLocationData,
}) => (
  <DefaultModal
    props={{
      visible,
      title: 'Edit Transaction',
      onCancel: closeForm,
      destroyOnClose: true,
      width: breakpoints.lg,
    }}>
    <EditTransactionForm
      selectedTransactionType={selectedTransactionType}
      closeForm={closeForm}
      transaction={transaction}
      transactionTypes={transactionTypes}
      locations={locations}
      fetchNextPageLocationData={fetchNextPageLocationData}
    />
  </DefaultModal>
);

export default TransactionModal;
