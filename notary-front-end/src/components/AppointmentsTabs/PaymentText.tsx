import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import React from 'react';
import type { IAppointment } from 'types/appointments';
import { RoleEnum } from 'types/user';
import { formatCurrency } from 'utils';
import { getAppointmentPrice } from 'utils/appointment';

const PaymentText: React.FC<{ appointment?: IAppointment }> = ({ appointment }) => {
  const { role: userRole } = useCurrentLoggedInUser();
  if (!appointment) return null;
  const { clientTotalFee, notaryPrice, originNotaryPrice } = getAppointmentPrice(appointment);
  switch (userRole) {
    case RoleEnum.ADMIN:
      return (
        <div>
          <div className='gx-mb-2'>Client Price: ${clientTotalFee}</div>
          <div>Notary Cost: {formatCurrency(notaryPrice)}</div>
        </div>
      );

    case RoleEnum.CLIENT:
      return (
        <div>
          <span>Cost: {formatCurrency(clientTotalFee)}</span>
        </div>
      );

    case RoleEnum.NOTARY:
      return (
        <div>
          <span>Payment: {formatCurrency(originNotaryPrice)}</span>
        </div>
      );

    default:
      return null;
  }
};

export default PaymentText;
