import { Button, Col, Drawer, Input, Row, Select, Tabs } from 'antd';
import DataCard from 'components/DataCard';
import breakpoints from 'constants/breakpoints';
import { styled } from 'twin.macro';

export const AddSignatoryContainerStyled = styled(Row)`
  margin: 0;
  padding: 0;
  height: 100%;
  min-width: 140px;
`;

export const DataCardStyled = styled(DataCard)<{ $isMobileView?: boolean }>`
  & .custom-card-body-content {
    min-width: 290px;
  }
  & .custom-card-avatar-container {
    ${({ $isMobileView }) => ($isMobileView ? 'width: 100%' : '')};
  }
  & .data-card-right-content-container {
    margin-right: 40px !important;
  }
`;

export const NotaryNameStyled = styled.h2<{ $color?: string }>`
  border: none;
  display: inline-block;
  background: transparent;
  color: ${({ $color }) => $color || '#038fde'};
  font-size: 14px;
  padding: 0;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const ChangeNotaryButtonContainerStyled = styled(Col)`
  @media screen and (max-width: ${breakpoints.sm}) {
    width: 100%;
  }
`;

export const DrawerStyled = styled(Drawer)`
  .ant-drawer-content-wrapper {
    min-width: 450px !important;
    max-width: 500px !important;
    width: 50% !important;
    padding: 0;
    @media (max-width: ${breakpoints.md}) {
      width: 100% !important;
      min-width: 0 !important;
    }
  }
`;

export const EmptyDataContainerStyled = styled.div`
  background: white;
  padding: 30px;
`;

export const AppointmentsTabContainerStyled = styled.div`
  width: 100%;
  height: 100%;
  .ant-tabs-nav-wrap {
    margin-left: 15px;
  }
  .ant-tabs-content-holder {
    padding: 0;
    height: 100%;
  }
`;

export const TabsStyled = styled(Tabs)`
  .ant-tabs-nav {
    margin-bottom: 0;
  }
  height: 100%;
  .ant-tabs-content {
    height: 100%;
  }
`;

export const AvatarContainerStyled = styled.div`
  display: flex;
  width: 100%;
  height: 100%;
`;

// Padding in pixel
export const CARDS_LIST_PADDING = 15;

export const AppointmentCardsListStyled = styled.div`
  padding: ${CARDS_LIST_PADDING}px;
  margin: 0;

  display: flex;
  flex-direction: column;
  position: relative;
`;

export const NotaryDealContainer = styled.div`
  padding: 0 10px;
`;

export const NotaryDealOptionText = styled.div`
  line-height: 1.5rem;
  font-size: 16px;
  margin-top: 10px;
  white-space: pre-line;
  text-align: justify;
  &.mb-20 {
    margin-bottom: 20px;
  }
`;

export const NotaryDealOptionSelect = styled(Select)`
  position: relative;
  margin-top: 20px;
  width: 100%;

  .ant-select:not(.ant-select-customize-input),
  .ant-select-selector {
    background: #fafafa !important;
    border-radius: 7px !important;
    border: 1px solid rgba(0, 0, 0, 0.1) !important;
    box-shadow: none !important;
    color: #565f75;
    /* font-weight: 500; */
    height: 40px !important;

    .ant-select-selection-placeholder,
    .ant-select-selection-item {
      display: flex;
      align-items: center;
    }
  }
`;

export const ReportReason = styled(Select)`
  color: #565f75;
  /* font-weight: 500; */
`;

export const ButtonWrapper = styled.div`
  width: 100%;
  text-align: right;
`;

export const DealButton = styled(Button)`
  margin-top: 20px;
  font-size: 13px;
  font-weight: 600;
  border-radius: 6px;
`;

export const DealTitle = styled.span`
  color: #565f75;
  font-weight: bold;
`;

export const NotaryDealNote = styled(Input.TextArea)`
  min-height: 120px !important;
`;

export const ExpectPriceInput = styled(Input)`
  transition: all 0.2s ease;
  border-radius: 8px;
  color: #575e75;
  padding: 0.5rem 0.875rem;
  line-height: 1.25rem;
  font-size: 0.875rem;
  box-sizing: border-box;
  resize: none;
  overflow: auto;
  width: 100%;
  white-space: initial;
`;
