import DefaultModal from 'components/common/DefaultModal';
import AvatarForm from 'components/ProfileContent/AvatarForm';
import React from 'react';
import type { ICreateAvatarModalProps } from 'types/profile';

const UploadAvatarModal: React.FC<ICreateAvatarModalProps> = ({
  visible,
  onCloseModal,
  isCompanyAvatar,
  callbackOnUploadSuccess,
}) => (
  <DefaultModal
    props={{
      title: 'Upload new avatar',
      visible,
      destroyOnClose: true,
      maskClosable: false,
      closable: true,
      onCancel: onCloseModal,
    }}>
    <AvatarForm
      callbackOnUploadSuccess={callbackOnUploadSuccess}
      closeModal={onCloseModal}
      isCompanyAvatar={isCompanyAvatar}
    />
  </DefaultModal>
);

export default UploadAvatarModal;
