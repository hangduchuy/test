import { Tabs } from 'antd';
import breakpoints from 'constants/breakpoints';
import { styled } from 'twin.macro';

export const StyledTab = styled(Tabs)`
  & > .ant-tabs-nav {
    margin-bottom: 0;
  }
  & .ant-tabs-nav-wrap {
    @media screen and (max-width: ${breakpoints.xs}) {
      justify-content: center;
    }
  }
  & .ant-tabs-nav-list {
    gap: 1rem;
  }
  & .ant-tabs-tab {
    @media screen and (max-width: ${breakpoints.xs}) {
      margin: 0;
    }
  }
`;
export const StyledDiv = styled.div`
  .ant-list-header:has(> &) {
    background-color: #fbfbfb;
    border-top-left-radius: 6px;
    border-top-right-radius: 6px;
  }
`;
