import { Avatar } from 'antd';
import TextReadMore from 'components/TextReadMore';
import { FORMAT_DATE_FOR_DISPLAY_FULL } from 'constants/days';
import deviceSizes from 'constants/deviceSizes';
import useWindowSize from 'hooks/useWindowSize';
import moment from 'moment';
import React from 'react';
import type { Negotiation } from 'types/negotiation';
import { NegotiationStatus } from 'types/negotiation';
import { fastGetDefaultAvatarUrl, formatCurrency } from 'utils';

import { NegotiationDetailWrapper, NegotiationStatusWrapper } from './styled';

const NegotiationBlock: React.FC<{
  isPartner?: boolean;
  negotiation: Negotiation;
}> = ({ isPartner, negotiation }) => {
  const { isMobile } = useWindowSize(deviceSizes.numbers.md);

  const negotiationTime = moment(negotiation.createdAt || '').format(FORMAT_DATE_FOR_DISPLAY_FULL);
  const isNotRejected = negotiation.status !== NegotiationStatus.REJECTED;
  const isNotAccepted = negotiation.status !== NegotiationStatus.ACCEPTED;
  return (
    <div
      className={`flex ${isPartner ? 'self-start' : 'flex-row-reverse self-end'}`}
      style={{
        width: isMobile ? '100%' : '48%',
      }}>
      <div>
        <Avatar src={fastGetDefaultAvatarUrl(negotiation.user)} />
      </div>
      <NegotiationDetailWrapper
        $isPartner={isPartner}
        bodyStyle={{
          padding: '10px',
        }}>
        <p>
          <span className='text-primary-color'>Status: </span>
          <NegotiationStatusWrapper status={negotiation.status}>{negotiation.status}</NegotiationStatusWrapper>
        </p>
        {isNotRejected && (
          <p>
            <span className='text-primary-color'>Offer: </span>
            {formatCurrency(negotiation.desiredPrice)}
          </p>
        )}
        <p>
          <span className='text-primary-color'>Time: </span>
          {negotiationTime}
        </p>
        {isNotAccepted && negotiation.message && (
          <p>
            <span className='text-primary-color'>Message: </span>
            <TextReadMore text={negotiation.message} maxLength={100} />
          </p>
        )}
      </NegotiationDetailWrapper>
    </div>
  );
};

export default React.memo(NegotiationBlock);
