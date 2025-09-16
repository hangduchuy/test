import { UseQueryWrapperGenerator } from 'hooks/apollo/queryGenerator';
import { GET_REQUIRED_SCAN_ASSIGNMENT } from 'services/graphql/queries/appointmentAssignment.query';
import type { IAssignment } from 'types/appointmentAssignments';

const QUERY = GET_REQUIRED_SCAN_ASSIGNMENT;

type ReturnedDataType = {
  findRequiredScanDocumentAssignmentEntity: IAssignment[];
};
export const useQueryGetRequiredScanAssignment = UseQueryWrapperGenerator<ReturnedDataType>(QUERY);
