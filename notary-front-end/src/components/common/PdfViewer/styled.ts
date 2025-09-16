import { styled } from 'twin.macro';

export const StyledPdfViewer = styled.div`
  width: 100%;
  height: 100%;

  & .react-pdf__Document {
    position: relative;
    width: 100% !important;
    height: 100% !important;
    overflow: auto;
  }

  & .react-pdf__Page {
    width: 100% !important;
  }

  & .react-pdf__Page__canvas {
    height: auto !important;
    width: 100% !important;
  }

  & .react-pdf__message,
  & .react-pdf__message--error {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
  }
`;

export const StyledPage = styled.div`
  background-color: transparent;
  box-shadow: rgba(17, 17, 26, 0.1) 0px 4px 16px, rgba(17, 17, 26, 0.05) 0px 8px 32px;
  width: 100%;

  &:not(:last-child) {
    margin-bottom: 20px;
  }
`;

export const StyledPageIndicator = styled.div`
  position: absolute;
  bottom: 5%;
  left: 50%;
  background: white;
  transition: all ease-in-out 0.2s;
  border-radius: 8px;
  border: 1px solid #eaeaea;
  box-shadow: rgba(17, 17, 26, 0.05) 0px 4px 16px, rgba(17, 17, 26, 0.05) 0px 8px 32px;

  transform: translate(-50%, 0%);

  & div {
    padding: 10px;
    font-size: 15px;
    white-space: nowrap;
    display: flex;
    align-items: center;
    justify-content: center;
  }
`;

export const SpinnerWrapper = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
`;
