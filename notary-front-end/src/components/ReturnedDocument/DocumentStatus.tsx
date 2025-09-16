import { Tag } from 'antd';
import { ReturnedDocumentStatus } from 'constants/file';
import React from 'react';

const DocumentStatusComponent: React.FC<{
  status: ReturnedDocumentStatus;
}> = ({ status }) => {
  const returnedDocumentStatus: {
    title: string;
    backgroundColor: string;
  } = {
    title: '',
    backgroundColor: '',
  };

  switch (status) {
    case ReturnedDocumentStatus.MAILED:
      returnedDocumentStatus.title = ReturnedDocumentStatus.MAILED;
      returnedDocumentStatus.backgroundColor = '#2db7f5';
      break;
    case ReturnedDocumentStatus.SCANNED:
      returnedDocumentStatus.title = ReturnedDocumentStatus.SCANNED;
      returnedDocumentStatus.backgroundColor = '#fa8c15';
      break;
    case ReturnedDocumentStatus.ACCEPTED:
      returnedDocumentStatus.title = ReturnedDocumentStatus.ACCEPTED;
      returnedDocumentStatus.backgroundColor = '#51a351';
      break;
    case ReturnedDocumentStatus.REJECTED:
      returnedDocumentStatus.title = ReturnedDocumentStatus.REJECTED;
      returnedDocumentStatus.backgroundColor = '#fb565e';
      break;
    default:
      break;
  }
  return <Tag color={returnedDocumentStatus.backgroundColor}>{returnedDocumentStatus.title}</Tag>;
};

export default DocumentStatusComponent;
