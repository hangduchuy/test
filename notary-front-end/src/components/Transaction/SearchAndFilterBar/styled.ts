import { Input, Row } from 'antd';
import { styled } from 'twin.macro';

export const InputSearchStyled = styled(Input.Search)`
  & input {
    height: auto;
  }
`;

export const ContainerStyled = styled(Row)`
  border-radius: 10px;
  margin: 0;
  .ant-form-item {
    margin-bottom: 0;
  }
`;
