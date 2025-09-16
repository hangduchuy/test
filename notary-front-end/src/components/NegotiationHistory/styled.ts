import { Card } from 'antd';
import { styled } from 'twin.macro';
import { NegotiationStatus } from 'types/negotiation';

export const NegotiationBlockWrapper = styled.div`
  max-height: 50vh;
  flex-direction: column-reverse;
`;

export const NegotiationDetailWrapper = styled(Card)<{ $isPartner?: boolean }>`
  ${({ $isPartner }) => ($isPartner ? 'margin-left: 10px;' : 'margin-right: 10px;')}
  padding: 0;
`;

const negotiationColor = (status: NegotiationStatus): string | undefined => {
  switch (status) {
    case NegotiationStatus.PENDING:
      return '#de9203';
    case NegotiationStatus.ACCEPTED:
      return '#81D742';
    case NegotiationStatus.REJECTED:
      return 'red';
    default:
      return '';
  }
};

export const NegotiationStatusWrapper = styled.span<{ status: NegotiationStatus }>`
  ${({ status }) => `color: ${negotiationColor(status)}}`}
`;
