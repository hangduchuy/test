import classNames from 'classnames';
import { TAB_SIZE as PREVIEW_MODAL_BREAKPOINT } from 'constants/ThemeSetting';
import type { FC } from 'react';
import React from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from 'redux/types';

import type { IPreviewModalProps } from '../types';
import { MODAL_WIDTH, PREVIEW_DOCUMENT_ID, PREVIEW_FEEDBACK_ID, VERTICAL_PREVIEW_MODAL_CLASS } from './constants';
import DocumentFeedback from './DocumentFeedback';
import PreviewDocument from './PreviewDocument';
import { StyledPreviewModal, StyledPreviewModalContent } from './styled';

const PreviewModal: FC<IPreviewModalProps> = ({ visible, closeHandler, baseTitle, returnedDocument }) => {
  const { width: appWidth } = useSelector<RootState, RootState['common']>(({ common }) => common);

  const docId = returnedDocument?.file.id;
  const docName = returnedDocument?.file.name;
  const docType = returnedDocument?.file.type;

  const previewDocumentProps = {
    docId,
    docName,
    docType,
  };

  let title = baseTitle;
  if (docName && docName.length > 0) {
    title = `${baseTitle} - ${docName}`;
  }

  const modalContentClassName = classNames({ [VERTICAL_PREVIEW_MODAL_CLASS]: appWidth < PREVIEW_MODAL_BREAKPOINT });

  return (
    <StyledPreviewModal
      destroyOnClose
      maskClosable
      centered
      footer={null}
      visible={visible}
      onCancel={closeHandler}
      title={title}
      width={`${MODAL_WIDTH}vw`}>
      <StyledPreviewModalContent className={modalContentClassName}>
        <PreviewDocument wrapperId={PREVIEW_DOCUMENT_ID} {...previewDocumentProps} />
        <DocumentFeedback wrapperId={PREVIEW_FEEDBACK_ID} documentFeedback={returnedDocument?.feedback} />
      </StyledPreviewModalContent>
    </StyledPreviewModal>
  );
};

export default React.memo(PreviewModal);
