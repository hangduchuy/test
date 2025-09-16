import capitalize from 'lodash/capitalize';
import React from 'react';
import type { IContactType } from 'types/user';
import { ContactNumberType } from 'types/user';
import type { ITabDetailCommonProps } from 'types/UserTable';
import { formatPhoneNumber } from 'utils';

import { DetailContainerStyled, InfoExtraTextStyled, InfoTextStyled } from '../styled';

const ContactInformation: React.FC<ITabDetailCommonProps> = ({ user }) => {
  const { contacts } = user;

  const generateContacts = (cont: IContactType, index: number) => {
    return (
      <InfoTextStyled key={index}>
        <InfoExtraTextStyled>
          {cont.type && <span>{cont.type} - </span>}
          <span>{capitalize(cont.numberType)}:</span>
        </InfoExtraTextStyled>
        <span>
          {cont.numberType === ContactNumberType.CELL || cont.numberType === ContactNumberType.PHONE
            ? formatPhoneNumber(cont.number)
            : cont.number}
        </span>
      </InfoTextStyled>
    );
  };
  return (
    <>
      <DetailContainerStyled>
        {contacts.length > 0 ? contacts.map(generateContacts) : <InfoTextStyled>None</InfoTextStyled>}
      </DetailContainerStyled>
    </>
  );
};

export default React.memo(ContactInformation);
