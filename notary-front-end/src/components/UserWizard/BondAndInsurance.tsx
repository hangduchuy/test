import Portal from 'components/common/Portal';
import BondAndInsurance from 'components/ProfileContent/BondAndInsurance';
import { BondTypeValue } from 'components/ProfileContent/BondAndInsurance/types';
import { FormActionButtonStyled } from 'components/ProfileContent/styled';
import get from 'lodash/get';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { NotaryDocumentType } from 'types/profile';
import type { IDocumentType } from 'types/user';

import type { IUserWizardFormProps } from './types';

const BondAndInsuranceWizard: React.FC<IUserWizardFormProps> = ({
  userInfo,
  onClickNext,
  buttonLabel = 'Next',
  isActive,
  refetch,
  btnContainerQuerySelector,
}) => {
  const { t } = useTranslation();

  const userDocuments = get(userInfo, 'documents', []);
  const bonds: Record<BondTypeValue, IDocumentType[]> = {
    carinsurance: [],
    eoinsurance: [],
    bond: [],
  };
  userDocuments.forEach((doc: IDocumentType) => {
    if (doc.type !== NotaryDocumentType.BOND) return;
    switch (doc.details.bondType) {
      case BondTypeValue.carinsurance:
        bonds.carinsurance.push(doc);
        break;
      case BondTypeValue.eoinsurance:
        bonds.eoinsurance.push(doc);
        break;
      case BondTypeValue.bond:
        bonds.bond.push(doc);
        break;
      default:
        break;
    }
  });

  const onSubmit = () => {
    if (Object.values(bonds).every((bond) => bond.length > 0)) {
      onClickNext?.();
    }
  };
  return (
    <div className='last-fill-remaining-space'>
      <BondAndInsurance user={userInfo} refetchUserData={refetch} />
      <Portal containerQuerySelector={btnContainerQuerySelector}>
        <FormActionButtonStyled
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

export default React.memo(BondAndInsuranceWizard);
