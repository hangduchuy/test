import { DetailContainerStyled, InfoTextStyled, LabelStyled } from 'components/User/UsersList/UserDetailDrawer/styled';
import React from 'react';
import { useTranslation } from 'react-i18next';
import type { ITabDetailCommonProps } from 'types/UserTable';
import { getUsStates } from 'utils';

const DocumentShippingAddress: React.FC<ITabDetailCommonProps> = ({ user }) => {
  const { t } = useTranslation();

  const { address1, address2, zip, state, city, mailedCheck, payableName } = user.paymentAddress || {};

  return (
    <>
      <DetailContainerStyled>
        <LabelStyled>{t('userProfile.info.paymentMethod')}</LabelStyled>
        <InfoTextStyled>{mailedCheck ? 'Mailed Check' : 'Not Set'}</InfoTextStyled>
      </DetailContainerStyled>
      <DetailContainerStyled>
        <LabelStyled>{t('userProfile.info.payableName')}</LabelStyled>
        <InfoTextStyled>{payableName || 'Not Set'}</InfoTextStyled>
      </DetailContainerStyled>
      <DetailContainerStyled>
        <LabelStyled>{t('userProfile.info.address1')}</LabelStyled>
        <InfoTextStyled>{address1 || 'Not Set'}</InfoTextStyled>
      </DetailContainerStyled>
      <DetailContainerStyled>
        <LabelStyled>{t('userProfile.info.address2')}</LabelStyled>
        <InfoTextStyled>{address2 || 'Not Set'}</InfoTextStyled>
      </DetailContainerStyled>
      <DetailContainerStyled>
        <LabelStyled>{t('userProfile.info.city')}</LabelStyled>
        <InfoTextStyled>{city || 'Not Set'}</InfoTextStyled>
      </DetailContainerStyled>
      <DetailContainerStyled>
        <LabelStyled>{t('userProfile.info.zip')}</LabelStyled>
        <InfoTextStyled>{zip || 'Not Set'}</InfoTextStyled>
      </DetailContainerStyled>
      <DetailContainerStyled>
        <LabelStyled>{t('userProfile.info.state')}</LabelStyled>
        <InfoTextStyled>{getUsStates(state) || 'Not Set'}</InfoTextStyled>
      </DetailContainerStyled>
    </>
  );
};

export default React.memo(DocumentShippingAddress);
