import { useMutation } from '@apollo/client';
import DefaultModal from 'components/common/DefaultModal';
import React, { useMemo, useState } from 'react';
import SweetAlert from 'react-bootstrap-sweetalert';
import { useTranslation } from 'react-i18next';
import { DELETE_SERVICE_TYPE } from 'services/graphql/mutations/services';
import type { IServiceRelatedModalProps } from 'types/serviceType';
import { getErrorMessage } from 'utils';

import CreateServiceForm from './ServiceForm';

const CreateServiceModal: React.FC<IServiceRelatedModalProps> = ({
  modalVisible,
  callbackOnCreateSuccess,
  refetch,
  closeModal,
  activeService,
  callbackOnEditSuccess,
  callbackOnDeleteSuccess,
}) => {
  const { t } = useTranslation();

  const titleId = useMemo(() => {
    if (modalVisible?.includes('add')) return 'appModule.addServiceType';
    if (modalVisible?.includes('edit')) return 'appModule.editServiceType';
    return '';
  }, [modalVisible]);

  const [deleteServiceType] = useMutation(DELETE_SERVICE_TYPE);

  const [error, setError] = useState<string | null>(null);

  const onDeleteServiceTypeConfirm = async () => {
    if (error) {
      setError(null);
      closeModal();
      return;
    }
    try {
      await deleteServiceType({
        variables: {
          id: activeService?.id,
        },
      });
      callbackOnDeleteSuccess?.();
    } catch (err) {
      setError(getErrorMessage(err) || 'Unknown error!');
    }
  };

  const deleteAlertVisible = useMemo(() => !!modalVisible?.includes('delete-service-type'), [modalVisible]);
  return (
    <>
      <DefaultModal
        props={{
          title: t(titleId as any),
          visible: modalVisible?.includes('service-type') && !modalVisible?.includes('delete'),
          onCancel: closeModal,
          bodyStyle: { padding: 0 },
          destroyOnClose: true,
        }}>
        <CreateServiceForm
          refetch={refetch}
          callbackOnCreateSuccess={callbackOnCreateSuccess}
          callbackOnEditSuccess={callbackOnEditSuccess}
          callbackOnDeleteSuccess={modalVisible?.includes('delete') ? callbackOnDeleteSuccess : undefined}
          activeService={modalVisible?.includes('edit') ? activeService : undefined}
        />
      </DefaultModal>
      <SweetAlert
        show={deleteAlertVisible || !!error}
        warning={!error}
        error={!!error}
        title={!error ? t('appModule.deleteRecordTitle') : t('sweetAlerts.error')}
        confirmBtnText={!error ? t('appModule.delete') : t('sweetAlerts.ok')}
        onConfirm={onDeleteServiceTypeConfirm}
        onCancel={closeModal}
        showCancel={!error}
        reverseButtons>
        {!error ? t('appModule.deleteRecordBody') : error}
      </SweetAlert>
    </>
  );
};
export default React.memo(CreateServiceModal);
