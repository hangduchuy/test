import ContainerHeader from 'components/ContainerHeader';
import WithAddableInputFormTemplate from 'components/ProfileContent/WithAddableInputFormTemplate';
import breakpoints from 'constants/breakpoints';
import { styled } from 'twin.macro';

export const MobileContainerHeaderStyled = styled(ContainerHeader)`
  padding: 15px;
  background: white;
  min-height: 66px;
  border-bottom: 1px solid #dedede;
`;

export const WithAddableInputFormTemplateStyled = styled(WithAddableInputFormTemplate)`
  & .addable-input-element-container {
    padding-bottom: 8px !important;
  }
`;

export const InputsContainerStyled = styled.div`
  width: 420px;
  max-width: 100%;
  @media (min-width: ${breakpoints.lg}) {
    width: 650px;
  }
`;
