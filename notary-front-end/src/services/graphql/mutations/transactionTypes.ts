import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import TRANSACTION_TYPES_FRAGMENT from '../fragments/services/transactionTypes';

// eslint-disable-next-line import/prefer-default-export
export const CREATE_TRANSACTION_TYPE = gql`
  ${TRANSACTION_TYPES_FRAGMENT}
  mutation createTransactionTypeEntity($doc: TransactionTypeInput!) {
    createTransactionTypeEntity(doc: $doc) {
      ${spreadFragment(TRANSACTION_TYPES_FRAGMENT)}
    }
  }
`;

export const UPDATE_TRANSACTION_TYPE = gql`
  ${TRANSACTION_TYPES_FRAGMENT}
  mutation updateTransactionTypeEntity($updatedDoc: TransactionTypeInput!, $filter: TransactionTypeInput!) {
    updateTransactionTypeEntity(updatedDoc: $updatedDoc, filter: $filter) {
      ${spreadFragment(TRANSACTION_TYPES_FRAGMENT)}
    }
  }
`;

export const DELETE_TRANSACTION_TYPE = gql`
  mutation deleteTransactionTypeEntity($id: String!) {
    deleteTransactionTypeEntity(id: $id) {
      message
    }
  }
`;
