import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import CONTACTS_FRAGMENT from '../fragments/contacts';

// eslint-disable-next-line import/prefer-default-export
export const UPDATE_CONTACTS = gql`
  ${CONTACTS_FRAGMENT}
  mutation UpdateContact($updatedDoc: [ContactInput!]!, $filter: [ContactInput!]!) {
    updateManyContactEntity(updatedDoc: $updatedDoc, filter: $filter) {
      ${spreadFragment(CONTACTS_FRAGMENT)}
    }
  }
`;

export const CREATE_CONTACTS = gql`
  ${CONTACTS_FRAGMENT}
  mutation CREATE_CONTACTS($doc: [ContactInput!]!) {
    createManyContactEntity(doc: $doc) {
      ${spreadFragment(CONTACTS_FRAGMENT)}
    }
  }
`;

export const DELETE_CONTACTS = gql`
  mutation DELETE_CONTACTS($id: [String!]!) {
    deleteManyContactEntity(ids: $id) {
      message
    }
  }
`;
