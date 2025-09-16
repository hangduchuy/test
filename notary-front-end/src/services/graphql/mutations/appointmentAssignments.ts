import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import APPOINTMENT_ASSIGNMENTS_FRAGMENT from '../fragments/appointmentAssignments/appointmentAssignments';

export const CREATE_APPOINTMENT_ASSIGNMENT = gql`
  mutation createAssignmentEntity($doc: AssignmentInput!) {
    createAssignmentEntity(doc: $doc) {
      id
    }
  }
`;

export const UPDATE_APPOINTMENT_ASSIGNMENT = gql`
  ${APPOINTMENT_ASSIGNMENTS_FRAGMENT}
  mutation updateAssignmentEntity($updatedDoc: AssignmentInput!, $filter: AssignmentInput!) {
    updateAssignmentEntity(updatedDoc: $updatedDoc, filter: $filter) {
      ${spreadFragment(APPOINTMENT_ASSIGNMENTS_FRAGMENT)}
    }
  }
`;

export const DELETE_APPOINTMENT_ASSIGNMENT = gql`
  mutation deleteAssignmentEntity($id: String!) {
    deleteAssignmentEntity(id: $id) {
      message
    }
  }
`;

export const CREATE_MANY_APPOINTMENT_ASSIGNMENT = gql`
  ${APPOINTMENT_ASSIGNMENTS_FRAGMENT}
  mutation createManyAssignmentEntity($doc: [AssignmentInput!]!) {
    createManyAssignmentEntity(doc: $doc) {
      ${spreadFragment(APPOINTMENT_ASSIGNMENTS_FRAGMENT)}
    }
  }
`;

export const UPDATE_MANY_APPOINTMENT_ASSIGNMENT = gql`
  ${APPOINTMENT_ASSIGNMENTS_FRAGMENT}
  mutation updateManyAssignmentEntity($updatedDoc: [AssignmentInput!]!, $filter: [AssignmentInput!]!) {
    updateManyAssignmentEntity(updatedDoc: $updatedDoc, filter: $filter) {
      ${spreadFragment(APPOINTMENT_ASSIGNMENTS_FRAGMENT)}
    }
  }
`;

export const DELETE_MANY_APPOINTMENT_ASSIGNMENT = gql`
  mutation deleteManyAssignmentEntity($id: [String!]!) {
    deleteManyAssignmentEntity(id: $id) {
      message
    }
  }
`;
