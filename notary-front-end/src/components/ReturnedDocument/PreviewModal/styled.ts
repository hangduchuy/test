import { Modal } from 'antd';
import { styled } from 'twin.macro';

import { MODAL_HEIGHT, PREVIEW_DOCUMENT_ID, PREVIEW_FEEDBACK_ID, VERTICAL_PREVIEW_MODAL_CLASS } from './constants';

export const StyledPreviewModal = styled(Modal)`
  padding: 0;

  & .ant-modal-content {
    height: ${MODAL_HEIGHT}vh;
    padding: 0;
    display: flex;
    flex-direction: column;

    & .ant-modal-header {
      flex: 0 1 auto;
    }

    & .ant-modal-body {
      display: grid;
      grid-template-rows: minmax(0, 1fr);
      flex-grow: 1;
      overflow-y: auto;
    }
  }
`;

export const StyledPreviewModalContent = styled.div`
  height: 100%;
  display: flex;
  gap: 28px;

  & > #${PREVIEW_DOCUMENT_ID}, & > #${PREVIEW_FEEDBACK_ID} {
    border: 1px solid #e8e8e8;
    border-radius: 6px;
  }

  & > #${PREVIEW_DOCUMENT_ID} {
    flex: 0 0 calc(73% - 14px);
    width: calc(73% - 14px);
    overflow: hidden;
  }

  & > #${PREVIEW_FEEDBACK_ID} {
    flex: 0 0 calc(27% - 14px);
    width: calc(27% - 14px);
    padding: 12px 16px;
  }

  &.${VERTICAL_PREVIEW_MODAL_CLASS} {
    flex-direction: column;
    overflow: auto;

    & > #${PREVIEW_DOCUMENT_ID} {
      flex-basis: 80%;
      height: 80%;
    }

    & > #${PREVIEW_FEEDBACK_ID} {
      flex-basis: 20%;
      overflow: visible;
    }

    & > #${PREVIEW_DOCUMENT_ID}, & > #${PREVIEW_FEEDBACK_ID} {
      width: 95%;
      margin: auto;
    }
  }
`;
