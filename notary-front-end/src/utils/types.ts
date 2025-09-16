import type { DocumentFileType } from 'constants/file';
import type { IPagination } from 'types/common';

interface IResolverFunctionProp {
  mutation: (...args: any) => Promise<any>;
  loading: boolean;
}

export interface IResolverReturnProps {
  create?: IResolverFunctionProp;
  update?: IResolverFunctionProp;
  delete?: IResolverFunctionProp;
  createOrUpdate?: IResolverFunctionProp;
}

export interface IGraphQLResponseData<T = any> {
  data: T[];
  meta: IPagination;
}

export type GetEncryptedFilesLinks = (
  fileId: string,
  name?: string,
  documentType?: DocumentFileType,
) => Promise<{ viewUrl: string; downloadUrl: string }>;

export type GetFormattedSignatoryInfoOutput = {
  fullName: string;
  formattedPhone: string;
  formattedEmail: string;
  avatarSrc: string;
};

/**
 * It's used for get type of data in find many query
 * Q stands for query that's generated from graphql
 */
export type ExactDataType<Q> = Q extends { data: (infer U)[] } ? U : never;
