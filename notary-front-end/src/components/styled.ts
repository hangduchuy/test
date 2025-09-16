import { Row } from 'antd';
import { styled } from 'twin.macro';

export const TextOnlyStyled = styled.span<{ $color?: string; $alignRight?: boolean }>`
  border: none;
  display: inline-block;
  background: transparent;
  color: ${({ $color }) => $color || '#038fde'};
  font-size: 14px;
  padding: 0;
  margin: 0;
  ${({ $alignRight }) => ($alignRight ? 'text-align: right;' : '')}
`;

export const InviteButtonContainerStyled = styled(Row)`
  margin: 0;
  flex-wrap: nowrap;
`;

export const AddIconStyled = styled.span`
  font-weight: 400;
  font-size: 20px;
  margin-right: 5px;
`;
