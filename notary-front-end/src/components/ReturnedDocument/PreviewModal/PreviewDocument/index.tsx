import { handleDownloadGenerator, handleViewGenerator } from 'components/common/LinkedDocument';
import PdfViewer from 'components/common/PdfViewer';
import Spinner from 'components/Spinner';
import { DocumentFileType } from 'constants/file';
import type { FC } from 'react';
import React, { useEffect, useState } from 'react';
import { getEncryptedFilesLinks } from 'utils';

import ActionButtons from '../ActionButtons';
import { StyledPreviewDocument } from './styled';

export interface PreviewDocumentProps {
  wrapperId: string;
  docId?: string;
  docName?: string;
  docType?: string;
}

const PreviewDocument: FC<PreviewDocumentProps> = ({ wrapperId, docId = '', docName, docType }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [docUrl, setDocUrl] = useState('');

  useEffect(() => {
    getEncryptedFilesLinks(docId, docName, DocumentFileType.RETURNED_DOCUMENT).then(async (url) => {
      setIsLoading(false);
      setDocUrl(url.viewUrl);
    });
  }, [docId, docName]);

  const isImage = docType?.includes('image') || false;
  const getPreviewContent = () => (isImage ? <img src={docUrl} alt={docName} /> : <PdfViewer pdfUrl={docUrl} />);

  return (
    <StyledPreviewDocument id={wrapperId}>
      <ActionButtons
        clickViewHandler={handleViewGenerator({
          id: docId,
          name: docName,
          documentType: DocumentFileType.RETURNED_DOCUMENT,
        })}
        clickDownloadHandler={handleDownloadGenerator({
          id: docId,
          name: docName,
          documentType: DocumentFileType.RETURNED_DOCUMENT,
        })}
      />
      {isLoading ? <Spinner color='#038fde' /> : getPreviewContent()}
    </StyledPreviewDocument>
  );
};
export default React.memo(PreviewDocument);
