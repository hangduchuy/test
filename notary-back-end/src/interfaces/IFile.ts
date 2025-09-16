'use strict';

export interface IFile {
  encoding: string;
  buffer: Buffer;
  fieldname: string;
  mimetype: string;
  originalname: string;
  size: number;
}

export interface ISignedUrlFile {
  filename: string;
  filetype: string;
  userId: string;
}

export interface ISignedUrlDto {
  id?: string;
  success: boolean;
  urls: string[];
  thumbnailUrl?: string;
  pipeFrom?: string;
  thumbnailPipeFrom?: string;
  path?: string;
  error?: string;
  documentId?: string;
  order?: number;
}

export interface ISignedUrlFileInput {
  name: string;
  type: string;
  userId?: string;
  documentId?: string;
  isAvatar?: boolean;
  companyId?: string;
  order?: number;
}
