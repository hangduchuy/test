import { styled } from 'twin.macro';

export const StyledGallery = styled.div`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;

  .ant-image {
    border-radius: 8px;
    overflow: hidden;
    position: relative;

    img {
      object-fit: cover;
    }
  }
`;

export const StyledSpinnerWrapper = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
`;
