import React from 'react';
import type { ICompany } from 'types/company';
import type { IUser } from 'types/user';
import { formatAddress } from 'utils';

const AddressInfo: React.FC<{ user?: IUser; company?: ICompany }> = ({ user, company }) => {
  const adressString = formatAddress(user || company?.address);
  if (!adressString) {
    return (
      <div>
        <div className='gx-info-content'>None</div>
      </div>
    );
  }
  return (
    <div>
      <div className='gx-info-content mb-10'>{adressString}</div>
    </div>
  );
};

export default React.memo(AddressInfo);
