import { Row } from 'antd';
import { styled } from 'twin.macro';

export const MainContentsStyled = styled(Row)`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;

  margin: 0 !important;

  & > * {
    width: 100%;
  }
`;
