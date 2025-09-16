import DefaultModal from 'components/common/DefaultModal';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import React from 'react';
import { useTranslation } from 'react-i18next';
import type { GeneralFunction } from 'types/common';
import { RoleEnum } from 'types/user';

import CreateUserByAdminForm from './components/CreateUserByAdminForm';
import UserFormByLocationAdmin from './components/UserFormByLocationAdmin';

const CreateUserModal: React.FC<{
  refetchUserData: (...args: any[]) => any;
  onCloseModal: GeneralFunction;
  visible?: boolean;
}> = ({ refetchUserData, onCloseModal, visible }) => {
  const { t } = useTranslation();

  const isClient = useCurrentLoggedInUser().role === RoleEnum.CLIENT;
  const clientModalProps = isClient ? { width: 768, bodyStyle: { padding: 0 } } : {};

  return (
    <DefaultModal
      props={{
        title: t('appModule.inviteUser'),
        visible,
        onCancel: onCloseModal,
        ...clientModalProps,
      }}>
      <>
        {!isClient && <CreateUserByAdminForm refetchUserData={refetchUserData} onCloseModal={onCloseModal} />}
        {isClient && <UserFormByLocationAdmin refetchUserData={refetchUserData} onCloseModal={onCloseModal} />}
      </>
    </DefaultModal>
  );
};

export default React.memo(CreateUserModal);
