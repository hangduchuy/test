import { UseQueryWrapperGenerator } from 'hooks/apollo/queryGenerator';
import { GET_RETURNED_DOCUMENT } from 'services/graphql/queries/returnedDocument.query';
import type { IReturnedDocument } from 'types/file';

const QUERY = GET_RETURNED_DOCUMENT;

type ReturnedDataType = {
  findOneReturnedDocument: IReturnedDocument;
};
export const useQueryGetReturnedDocument = UseQueryWrapperGenerator<ReturnedDataType>(QUERY);
