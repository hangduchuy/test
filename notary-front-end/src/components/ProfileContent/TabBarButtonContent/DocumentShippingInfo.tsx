import get from 'lodash/get';
import React from 'react';
import type { IUser, IUserAddress } from 'types/user';
import { formatAddress } from 'utils';

const DocumentShippingInfo: React.FC<{ user: IUser }> = ({ user }) => {
  const shippingAddress: IUserAddress | undefined = get(user, 'docShippingAddress');
  const isOwnScanner = user.ableScanDoc;
  if (!shippingAddress) return <div className='gx-info-content mb-10'>None</div>;
  return (
    <div>
      {isOwnScanner && <div className='gx-info-content'>Own a scanner</div>}
      <div className='gx-info-content mb-10'>{formatAddress(user.docShippingAddress)}</div>
      {/* <div className='gx-info-content mb-10'>{paymentAddress}</div> */}
    </div>
  );
};

export default React.memo(DocumentShippingInfo);
