export interface ISignedUrls {
  id: string;
  success: boolean;
  urls: string[];
  thumbnailUrl: string;
  pipeFrom: string;
  thumbnailPipeFrom: string;
  path: string;
  error?: string;
}

export interface ISignedUrlFileInput {
  name: string;
  type: string;
  userId?: string;
  uid?: string;
  size?: number;
  isAvatar?: boolean;
  documentId?: string;
  companyId?: string;
}
