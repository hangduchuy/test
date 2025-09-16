import type { ILinkedDocumentActions } from 'components/common/LinkedDocument/types';
import type { IFile, IReturnedDocument } from 'types/file';

export type FileArgs = {
  name?: string;
  description?: string;
};

export interface IContent {
  text: string;
  imageUrls: string[];
}

export interface IDecisionButtonProps {
  clickAcceptHandler: () => void;
  clickRejectHandler: () => void;
}

export interface IFileTableProps extends Partial<IFile>, ILinkedDocumentActions, IDecisionButtonProps {
  key: string;
  sizeAsKb: string;
  viewUrl: string;
}

export interface IBasicModalProps {
  visible: boolean;
  closeHandler: () => void;
}

export interface IPreviewModalProps extends IBasicModalProps {
  baseTitle: string;
  returnedDocument?: IReturnedDocument;
  // previewFeedbacks: IPreviewFeedback[];
}

export enum DocumentActionModal {
  REJECT = 'reject',
  ACCEPT = 'accept',
}
