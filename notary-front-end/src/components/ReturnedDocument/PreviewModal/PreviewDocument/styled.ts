import { styled } from 'twin.macro';

export const StyledPreviewDocument = styled.div`
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;

  height: 100%;
  width: 100%;

  & > img {
    max-width: 100%;
    max-height: 100%;
    object-fit: scale-down;
  }
`;
