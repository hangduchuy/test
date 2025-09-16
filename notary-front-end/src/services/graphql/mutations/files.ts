import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import FILES_FRAGMENT from '../fragments/documents/files';

export const UPDATE_FILES = gql`
  ${FILES_FRAGMENT}
  mutation updateManyFileEntity($updatedDoc: [FileInput!]!, $filter: [FileInput!]!) {
    updateManyFileEntity(updatedDoc: $updatedDoc, filter: $filter) {
      ${spreadFragment(FILES_FRAGMENT)}
    }
  }
`;

export const UPDATE_FILE = gql`
  mutation updateFileEntity($updatedDoc: FileInput!, $filter: FileInput!) {
    updateFileEntity(updatedDoc: $updatedDoc, filter: $filter) {
      id
    }
  }
`;

export const CREATE_FILES = gql`
  ${FILES_FRAGMENT}
  mutation createManyFileEntity($doc: [FileInput!]!) {
    createManyFileEntity(doc: $doc) {
      ${spreadFragment(FILES_FRAGMENT)}
    }
  }
`;

export const CREATE_FILE_SINGLE = gql`
  ${FILES_FRAGMENT}
  mutation CreateFile($doc: FileInput!) {
    createFileEntity(doc: $doc) {
      ${spreadFragment(FILES_FRAGMENT)}
    }
  }
`;

export const DELETE_FILES = gql`
  mutation deleteManyFileEntity($ids: [String!]!) {
    deleteManyFileEntity(ids: $ids) {
      message
    }
  }
`;

export const DELETE_FILE_SINGLE = gql`
  mutation DeleteFile($id: String!) {
    deleteFileEntity(id: $id) {
      affected
      message
    }
  }
`;
