import get from 'lodash/get';
import React from 'react';
import type { IPaymentAddress, IUser } from 'types/user';
import { formatAddress } from 'utils';

const PaymentInfo: React.FC<{ user: IUser }> = ({ user }) => {
  const paymentAddress: IPaymentAddress | undefined = get(user, 'paymentAddress');
  if (!paymentAddress) return <div className='gx-info-content mb-10'>None</div>;
  return (
    <div>
      <div className='gx-info-content mb-10'>{formatAddress(user.paymentAddress)}</div>
      {/* <div className='gx-info-content mb-10'>{paymentAddress}</div> */}
    </div>
  );
};

export default React.memo(PaymentInfo);
