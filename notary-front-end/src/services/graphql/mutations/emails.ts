import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import OTHER_EMAILS_FRAGMENT from '../fragments/otherEmails';

// eslint-disable-next-line import/prefer-default-export
export const UPDATE_EMAIL = gql`
  ${OTHER_EMAILS_FRAGMENT}
  mutation updateManyEmailEntity($updatedDoc: [EmailInput!]!, $filter: [EmailInput!]!) {
    updateManyEmailEntity(updatedDoc: $updatedDoc, filter: $filter) {
      ${spreadFragment(OTHER_EMAILS_FRAGMENT)}
    }
  }
`;

export const CREATE_EMAIL = gql`
  ${OTHER_EMAILS_FRAGMENT}
  mutation createManyEmailEntity($doc: [EmailInput!]!) {
    createManyEmailEntity(doc: $doc) {
      ${spreadFragment(OTHER_EMAILS_FRAGMENT)}
    }
  }
`;

export const DELETE_EMAIL = gql`
  mutation deleteManyEmailEntity($id: [String!]!) {
    deleteManyEmailEntity(ids: $id) {
      message
    }
  }
`;
