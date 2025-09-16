import type { UploadFile } from 'antd/lib/upload/interface';

export type AddDocumentsFormikValues = {
  description: string;
  notes: string;
  files: UploadFile[]; // just have 1 element
};
