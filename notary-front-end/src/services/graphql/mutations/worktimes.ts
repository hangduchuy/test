import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import WORKTIMES_FRAGMENT from '../fragments/availabilities/worktimes';

// eslint-disable-next-line import/prefer-default-export
export const UPDATE_WORKTIME = gql`
  ${WORKTIMES_FRAGMENT}
  mutation UPDATE_WORKTIME($updatedDoc: [WorktimeInput!]!, $filter: [WorktimeInput!]!) {
    updateManyWorktimeEntity(updatedDoc: $updatedDoc, filter: $filter) {
      ${spreadFragment(WORKTIMES_FRAGMENT)}
    }
  }
`;

export const CREATE_WORKTIME = gql`
  ${WORKTIMES_FRAGMENT}
  mutation CREATE_WORKTIME($doc: [WorktimeInput!]!) {
    createManyWorktimeEntity(doc: $doc) {
      ${spreadFragment(WORKTIMES_FRAGMENT)}
    }
  }
`;

export const DELETE_WORKTIME = gql`
  mutation DELETE_WORKTIME($ids: [String!]!) {
    deleteManyWorktimeEntity(ids: $ids) {
      message
    }
  }
`;
