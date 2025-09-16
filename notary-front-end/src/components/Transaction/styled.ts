import { Col, Collapse } from 'antd';
import breakpoints from 'constants/breakpoints';
import { styled } from 'twin.macro';

export const AvatarContainerStyled = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100%;
`;

export const TransactionFormContainerStyled = styled.div`
  padding: 0 32px;
`;

export const CollapseStyled = styled(Collapse)`
  & .anticon.anticon-right.ant-collapse-arrow {
    padding: 0;
    top: 50%;
    transform: translateY(-50%);
  }
  & .ant-collapse-content-box {
    padding: 20px;
  }
`;
// padding: 10px 25px 25px;

export const InputsContainerStyled = styled.div`
  width: 420px;
  max-width: 100%;
  @media (min-width: ${breakpoints.lg}) {
    width: 650px;
    max-width: 70%;
  }
`;

export const IconStyled = styled.i`
  &::before {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
  }
`;

export const TextOnlyButtonStyled = styled.button<{ $color?: string }>`
  border: none;
  background: transparent;
  color: ${({ $color }) => $color || '#038fde'};
  font-size: 14px;
  padding: 0;
  cursor: pointer;
`;

export const LabelStyled = styled.span`
  font-weight: 500;
  font-size: 16px;
`;

export const TransactionSectionContainerStyled = styled.div`
  padding-bottom: 1.5rem;
`;

export const TransactionTableContainerStyled = styled.div`
  .ant-pagination {
    margin-right: 10px;
  }
`;

export const DetailDrawerStyled = styled(Col)<{ $isMobile?: boolean; $isActive?: boolean }>`
  height: 100%;
  display: flex;
  flex-flow: column nowrap;
  padding: 30px 0 0;
  border-left: 1px solid #c7c6c7;
  transition: all 0.15s;
  transform: translateX(${({ $isActive }) => ($isActive ? '0' : '100%')});
  ${({ $isMobile }) =>
    $isMobile
      ? `
        position: absolute;
        z-index: 10;
        left: 0;
        top: 0;
      `
      : ''}
  .ant-drawer-close {
    top: 0;
    padding: 5px;
  }
  .fields-container {
    width: 100% !important;
    max-width: 100% !important;
  }
  .transaction-form-section-header {
    border: none;
  }
`;

export const DetailFormContainerStyled = styled.div`
  padding: 0 10px;
  overflow-y: auto;
  flex: 1 1 auto;
`;

export const CloseButtonContainer = styled.div`
  position: absolute;
  top: 0;
  right: 0;
  & button {
    background: none;
    padding: 0;
    border: none;
    cursor: pointer;
  }
`;
