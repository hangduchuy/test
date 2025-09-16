import type { IAddress } from '@interfaces/IAddress';
import type { UserEntity } from '@modules/user/user.entity';

import { usStates } from './usStates';

export const formatAddress = (addressDetail?: IAddress | UserEntity): string => {
  if (!addressDetail) {
    return '';
  }
  const address = `${addressDetail.address1}${addressDetail.address2 ? ` ${addressDetail.address2}` : ''}`;
  const { city } = addressDetail;
  const isCityMentioned = true;
  const stateCode = addressDetail.state;
  const { zip } = addressDetail;
  return `${address}, ${city}${isCityMentioned ? '' : ' City'}, ${(usStates as any)[stateCode as any] as string} ${zip}`;
};
