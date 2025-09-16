import { Tooltip } from 'antd';
import type { DocumentFileType } from 'constants/file';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { formatFileSize, getEncryptedFilesLinks, ShortenFileName } from 'utils';

import { StyledContainer, StyledSpan } from './styled';
import type { ILinkedDocumentBodyProps } from './types';

export const handleViewGenerator = ({
  id,
  name = '',
  documentType,
}: {
  id: string;
  name?: string;
  documentType?: DocumentFileType;
}) => {
  if (!id) {
    return;
  }

  const clickViewFileHandler = async () => {
    const { viewUrl } = await getEncryptedFilesLinks(id, name, documentType);
    window.open(viewUrl, '_blank');
  };

  return clickViewFileHandler;
};

export const handleDownloadGenerator = ({
  id,
  name = '',
  documentType,
}: {
  id: string;
  name?: string;
  documentType?: DocumentFileType;
}) => {
  if (!id) {
    return;
  }

  const clickDownloadHandler = async () => {
    const { downloadUrl } = await getEncryptedFilesLinks(id, name, documentType);
    window.open(downloadUrl, '_blank');
  };

  return clickDownloadHandler;
};

export const LinkedDocumentBody: React.FC<ILinkedDocumentBodyProps> = ({
  name = '',
  description = '',
  size,
  threshold,
  disableDownload,
  clickDownloadHandler,
  clickViewHandler,
}) => {
  const { t } = useTranslation();
  return (
    <StyledContainer>
      {name && (
        <>
          <Tooltip title={t('document.open')}>
            <StyledSpan
              className='gx-link'
              onClick={() => {
                clickViewHandler?.();
              }}>
              {ShortenFileName(name, threshold)}
              {description ? `- ${description}` : ''}
            </StyledSpan>
          </Tooltip>
          {size && <span> {formatFileSize(size)}</span>}
        </>
      )}
      {!disableDownload && (
        <StyledSpan
          className='gx-link text-sm font-normal'
          onClick={(e) => {
            e?.stopPropagation?.();
            clickDownloadHandler?.();
          }}>
          [Download]
        </StyledSpan>
      )}
    </StyledContainer>
  );
};

const LinkedDocument: React.FC<{
  id: string;
  name?: string;
  description?: string;
  size?: number;
  threshold?: number;
  documentType?: DocumentFileType;
  disableDownload?: boolean;
}> = ({ id, name = '', description = '', size, documentType, threshold, disableDownload }) => {
  const clickViewHandler = handleViewGenerator({ id, name, documentType });
  const clickDownloadHandler = handleDownloadGenerator({ id, name, documentType });

  const linkedDocumentBodyProps: ILinkedDocumentBodyProps = {
    name,
    description,
    size,
    disableDownload,
    clickDownloadHandler,
    clickViewHandler,
  };

  return <LinkedDocumentBody {...linkedDocumentBodyProps} threshold={threshold} />;
};

export default LinkedDocument;
