export interface ILinkedDocumentActions {
  clickViewHandler?: () => void;
  clickDownloadHandler?: () => void;
}

export interface ILinkedDocumentAppearance {
  name?: string;
  description?: string;
  size?: number;
  threshold?: number;
  disableDownload?: boolean;
}

export interface ILinkedDocumentBodyProps extends ILinkedDocumentAppearance, ILinkedDocumentActions {}
export interface ILinkedDocumentProps extends ILinkedDocumentAppearance {
  id: string;
}
