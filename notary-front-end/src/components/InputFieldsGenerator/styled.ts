import { Col } from 'antd';
import { InputComponent } from 'components/common/Input';
import { styled } from 'twin.macro';
import { LABEL_TYPE } from 'types/input';

export const ControlledInputStyled = styled(InputComponent)`
  display: flex;
  width: 100%;
  min-height: 36px;
`;

export const SideFieldContainerColStyled = styled(Col)``;

export const DataOuterContainerStyled = styled.div<{ labelType?: LABEL_TYPE }>`
  display: flex;
  flex-flow: ${({ labelType }: any) =>
      labelType === LABEL_TYPE.above || labelType === LABEL_TYPE.under ? 'column' : 'row'}
    nowrap;
`;

export const DataContainerStyled = styled.div`
  display: flex;
  flex-flow: row nowrap;
  max-width: 100%;
  & > span {
    width: 100%;
  }
`;

export const LabelStyled = styled(Col)<{
  $labelType?: LABEL_TYPE;
  $marginHorizontal?: string;
  $marginVertical?: string;
}>`
  font-weight: 500;
  font-size: 16px;
  padding: 0;
  display: flex;
  align-items: center;
  margin-${({ $labelType }: any) => {
    switch ($labelType) {
      case LABEL_TYPE.above:
        return 'bottom';
      case LABEL_TYPE.left:
        return 'right';
      case LABEL_TYPE.under:
        return 'top';
      case LABEL_TYPE.right:
        return 'left';
      default:
        return 'right';
    }
  }}: ${({ $labelType, $marginHorizontal, $marginVertical }: any) => {
  switch ($labelType) {
    case LABEL_TYPE.above:
    case LABEL_TYPE.under:
      return $marginVertical || '5';
    case LABEL_TYPE.left:
    case LABEL_TYPE.right:
    default:
      return $marginHorizontal || '10';
  }
}}px;
  order: ${({ $labelType }: any) => {
    switch ($labelType) {
      case LABEL_TYPE.above:
      case LABEL_TYPE.left:
        return 0;
      case LABEL_TYPE.under:
      case LABEL_TYPE.right:
        return 1;
      default:
        return 0;
    }
  }};
`;
