import {
  DetailContainerStyled,
  InfoExtraTextStyled,
  InfoTextStyled,
} from 'components/User/UsersList/UserDetailDrawer/styled';
import React from 'react';
import type { IOtherEmailType } from 'types/user';
import type { ITabDetailCommonProps } from 'types/UserTable';

const ContactInformation: React.FC<ITabDetailCommonProps> = ({ user }) => {
  const { email, otherEmails } = user;

  const generateOtherEmails = (em: IOtherEmailType, index: number) => (
    <InfoTextStyled key={index}>
      {em.type && <InfoExtraTextStyled>{em.type}:</InfoExtraTextStyled>}
      <span>{em.address}</span>
    </InfoTextStyled>
  );

  return (
    <>
      <DetailContainerStyled>
        <InfoTextStyled>
          <InfoExtraTextStyled>MAIN:</InfoExtraTextStyled>
          <span>{email}</span>
        </InfoTextStyled>

        {otherEmails.length > 0 && otherEmails.map(generateOtherEmails)}
      </DetailContainerStyled>
    </>
  );
};

export default React.memo(ContactInformation);
