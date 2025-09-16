import { styled } from 'twin.macro';

export const ThumbnailContainer = styled.div`
  border-radius: 8px;
  width: 45px;
  height: 45px;
  overflow: hidden;

  display: flex;
  align-items: center;
  justify-content: center;
`;

export const ThumbnailImage = styled.img`
  width: 100%;
  height: 100%;
  background-size: cover;
`;
