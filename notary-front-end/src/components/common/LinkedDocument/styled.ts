import { styled } from 'twin.macro';

export const StyledContainer = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
`;

export const StyledSpan = styled.span`
  transition: color 0.2s ease-in-out;

  &:hover {
    color: #fa8c15;
  }
`;
