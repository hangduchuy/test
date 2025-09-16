import { useMutation } from '@apollo/client';
import React, { useMemo, useState } from 'react';
import SweetAlert from 'react-bootstrap-sweetalert';
import { useTranslation } from 'react-i18next';
import { DELETE_TRANSACTION_TYPE } from 'services/graphql/mutations/transactionTypes';
import type { IServiceRelatedModalProps } from 'types/serviceType';
import { getErrorMessage } from 'utils';

const CreateTransactionTypeModal: React.FC<IServiceRelatedModalProps> = ({
  modalVisible,
  closeModal,
  callbackOnDeleteSuccess,
  activeTransactionType,
}) => {
  const { t } = useTranslation();

  const [deleteTransactionType] = useMutation(DELETE_TRANSACTION_TYPE);

  const [error, setError] = useState<string | null>(null);

  const onDeleteTransactionTypeConfirm = async () => {
    if (error) {
      setError(null);
      closeModal();
      return;
    }
    try {
      await deleteTransactionType({
        variables: {
          id: activeTransactionType?.id,
        },
      });
      callbackOnDeleteSuccess?.();
    } catch (err) {
      setError(getErrorMessage(err) || 'Unknown error!');
    }
  };

  const deleteAlertVisible = useMemo(() => !!modalVisible?.includes('delete-transaction-type'), [modalVisible]);

  return (
    <>
      {/* {!modalVisible?.includes('delete') && (
        <DefaultModal
          props={{
            title: <FormattedMessage id={titleId} />,
            visible: modalVisible?.includes('transaction-type'),
            onCancel: closeModal,
            bodyStyle: { padding: 0 },
            destroyOnClose: true,
          }}>
          <CreateTransactionTypeForm
            activeService={activeService}
            refetch={refetch}
            callbackOnCreateSuccess={callbackOnCreateSuccess}
            callbackOnEditSuccess={callbackOnEditSuccess}
            // callbackOnDeleteSuccess={modalVisible?.includes('delete') ? callbackOnDeleteSuccess : undefined}
            activeTransactionType={modalVisible?.includes('edit') ? activeTransactionType : undefined}
          />
        </DefaultModal>
      )} */}
      <SweetAlert
        show={deleteAlertVisible || !!error}
        warning={!error}
        error={!!error}
        title={!error ? t('appModule.deleteRecordTitle') : t('sweetAlerts.error')}
        confirmBtnText={!error ? t('appModule.delete') : t('sweetAlerts.ok')}
        onConfirm={onDeleteTransactionTypeConfirm}
        onCancel={closeModal}
        showCancel={!error}
        reverseButtons>
        {!error ? t('appModule.deleteRecordBody') : error}
      </SweetAlert>
    </>
  );
};
export default React.memo(CreateTransactionTypeModal);
