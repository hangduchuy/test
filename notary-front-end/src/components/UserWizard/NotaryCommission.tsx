import Portal from 'components/common/Portal';
import NotaryCommissions from 'components/ProfileContent/NotaryCommissions';
import { FormActionButtonStyled } from 'components/ProfileContent/styled';
import get from 'lodash/get';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { NotaryDocumentType } from 'types/profile';
import type { IDocumentType } from 'types/user';

import type { IUserWizardFormProps } from './types';

const NotaryCommissionWizard: React.FC<IUserWizardFormProps> = ({
  userInfo,
  onClickNext,
  buttonLabel,
  isActive,
  btnContainerQuerySelector,
  refetch,
  nextLoading,
}) => {
  const { t } = useTranslation();

  const userDocuments = get(userInfo, 'documents', []);
  const commissions: IDocumentType[] = [];
  userDocuments.forEach((doc: IDocumentType) => {
    if (doc.type === NotaryDocumentType.COMMISSION) commissions.push(doc);
  });

  const onSubmit = () => {
    if (commissions?.length > 0) {
      onClickNext?.();
    }
  };
  return (
    <div className='last-fill-remaining-space'>
      <NotaryCommissions user={userInfo} refetchUserData={refetch} />
      <Portal containerQuerySelector={btnContainerQuerySelector}>
        <FormActionButtonStyled
          isLoading={nextLoading}
          buttonType='primary'
          htmlType='button'
          className={`gx-mb-0 gx-mr-0 ${!isActive ? 'gx-d-none' : ''}`}
          onClick={() => {
            onSubmit();
          }}>
          {buttonLabel || t('userProfile.saveProfile')}
        </FormActionButtonStyled>
      </Portal>
    </div>
  );
};

export default React.memo(NotaryCommissionWizard);
