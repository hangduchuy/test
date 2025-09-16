import { Skeleton } from 'antd';
import { styled } from 'twin.macro';
import Widget from 'Wieldly/components/Widget';

export const WidgetStyled = styled(Widget)`
  width: 350px;
  max-width: 100%;
  height: 150px; /* Exact height when skeleton loading */
`;

export const SkeletonStyled = styled(Skeleton).attrs((_props) => ({
  active: true,
  title: false,
}))``;
