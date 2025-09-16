import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import { fullNameFields } from '../fragments/commonFields';
import USER_FRAGMENT from '../fragments/user';

// eslint-disable-next-line import/prefer-default-export
export const UPDATE_USER = gql`
  ${USER_FRAGMENT}
  mutation updateUser($updatedDoc: UserInput!, $filter: UserInput!) {
    updateUserEntity(updatedDoc: $updatedDoc, filter: $filter) {
      ${spreadFragment(USER_FRAGMENT)}
    }
  }
`;

export const ENABLE_USER = gql`
  ${USER_FRAGMENT}
  mutation enableUserEntity($id: String) {
    enableUserEntity(id: $id) {
      ${spreadFragment(USER_FRAGMENT)}
    }
  }
`;

export const SIGN_UP_USER = gql`
  mutation signUpUserEntity($token: String!, $updatedDoc: UserInput!) {
    signUpUserEntity(token: $token, updatedDoc: $updatedDoc) {
      ${fullNameFields}
      email
      status
    }
  }
`;

export const CREATE_SPECIALIZED_SERVICE_TYPE_FOR_NOTARY = gql`
  mutation createNotaryServiceType($filter: UserInput!, $doc: UserInput!) {
    createNotaryServiceType(filter: $filter, doc: $doc) {
      id
    }
  }
`;

export const UPDATE_SIGNATORY = gql`
  mutation updateUser($updatedDoc: UserInput!, $filter: UserInput!) {
    updateUserEntity(updatedDoc: $updatedDoc, filter: $filter) {
      ${spreadFragment(USER_FRAGMENT)}
    }
  }
`;
