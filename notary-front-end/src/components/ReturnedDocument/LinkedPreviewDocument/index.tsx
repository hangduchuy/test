import { LinkedDocumentBody } from 'components/common/LinkedDocument';
import type { ILinkedDocumentBodyProps } from 'components/common/LinkedDocument/types';
import React from 'react';

const PreviewLinkedDocument: React.FC<ILinkedDocumentBodyProps> = ({
  name = '',
  description = '',
  size,
  clickDownloadHandler,
  clickViewHandler,
  threshold,
}) => {
  const linkedDocumentBodyProps: ILinkedDocumentBodyProps = {
    name,
    description,
    size,
    clickDownloadHandler,
    clickViewHandler,
  };

  return <LinkedDocumentBody {...linkedDocumentBodyProps} threshold={threshold} />;
};

export default PreviewLinkedDocument;
