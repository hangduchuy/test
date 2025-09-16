import { DetailContainerStyled, InfoTextStyled, LabelStyled } from 'components/User/UsersList/UserDetailDrawer/styled';
import React from 'react';
import { useTranslation } from 'react-i18next';
import type { ITabDetailCommonProps } from 'types/UserTable';

const GeneralInformation: React.FC<ITabDetailCommonProps> = ({ user }) => {
  const { t } = useTranslation();

  const { firstName, lastName } = user;

  return (
    <>
      <DetailContainerStyled>
        <LabelStyled>{t('userProfile.info.firstName')}</LabelStyled>
        <InfoTextStyled>{firstName || 'Not set'}</InfoTextStyled>
      </DetailContainerStyled>
      <DetailContainerStyled>
        <LabelStyled>{t('userProfile.info.lastName')}</LabelStyled>
        <InfoTextStyled>{lastName || 'Not set'}</InfoTextStyled>
      </DetailContainerStyled>
    </>
  );
};

export default React.memo(GeneralInformation);
