import React from 'react';
import { useTranslation } from 'react-i18next';
import type { ITabDetailCommonProps } from 'types/UserTable';

import { DetailContainerStyled, InfoTextStyled, LabelStyled } from '../styled';

const Company: React.FC<ITabDetailCommonProps> = ({ user }) => {
  const { t } = useTranslation();

  const { company } = user;

  return (
    <>
      <DetailContainerStyled>
        <LabelStyled>{t('userProfile.info.company')}</LabelStyled>
        <InfoTextStyled>{company?.name || 'Not Set'}</InfoTextStyled>
      </DetailContainerStyled>
    </>
  );
};

export default React.memo(Company);
