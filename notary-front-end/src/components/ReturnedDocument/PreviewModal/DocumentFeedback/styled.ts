import { styled } from 'twin.macro';

import { ACCEPT_COLOR } from '../constants';

export const StyledPreviewFeedback = styled.div`
  overflow: auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const offset = '3px';
export const StyledPreviewFeedbackHeader = styled.div`
  width: 100%;
  display: grid;
  column-gap: 12px;
  grid-template-columns: 50px auto;
  grid-template-rows: 1fr 1fr;
  justify-content: center;

  & > .feedback__user-avatar {
    grid-row: 1 / -1;
    border-radius: 50%;
    overflow: hidden;
    align-self: center;
  }

  & > .feedback__user-full-name {
    margin-top: ${offset};
    grid-row: 1;
    grid-column: 2 / -1;
    display: flex;
    align-items: center;

    & > h3 {
      margin: 0;
    }
  }

  & > .feedback__status {
    margin-bottom: ${offset};
    font-size: 15px;
    grid-row: 2;
    grid-column: 2 /-1;
    display: flex;
    align-items: center;
    gap: 5px;
    flex-wrap: wrap;

    & > .feedback__separator {
      user-select: none;
    }
  }
`;

export const StyledPreviewFeedbackContent = styled.div`
  line-height: 1.6;
  position: relative;
`;

export const Watermark = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);

  & > span {
    font-size: 110px;
    opacity: 0.4;
    color: ${ACCEPT_COLOR};
  }
`;
