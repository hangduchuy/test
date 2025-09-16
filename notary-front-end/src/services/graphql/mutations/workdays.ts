import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import WORKDAYS_FRAGMENT from '../fragments/availabilities/workdays';

// eslint-disable-next-line import/prefer-default-export
export const UPDATE_WORKDAY = gql`
  ${WORKDAYS_FRAGMENT}
  mutation UPDATE_WORKDAY($updatedDoc: [WorkdayInput!]!, $filter: [WorkdayInput!]!) {
    updateManyWorkdayEntity(updatedDoc: $updatedDoc, filter: $filter) {
      ${spreadFragment(WORKDAYS_FRAGMENT)}
    }
  }
`;

export const CREATE_WORKDAY = gql`
  ${WORKDAYS_FRAGMENT}
  mutation CREATE_WORKDAY($doc: [WorkdayInput!]!) {
    createManyWorkdayEntity(doc: $doc) {
      ${spreadFragment(WORKDAYS_FRAGMENT)}
    }
  }
`;

export const DELETE_WORKDAY = gql`
  mutation DELETE_WORKDAY($id: [String!]!) {
    deleteManyWorkdayEntity(ids: $id) {
      message
    }
  }
`;
