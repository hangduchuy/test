import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import TRANSACTION_TYPES_FRAGMENT from '../fragments/services/transactionTypes';
import TRANSACTIONS_FRAGMENT from '../fragments/transactions';

export const CREATE_TRANSACTION = gql`
  mutation createTransactionEntity($doc: TransactionInput!) {
    createTransactionEntity(doc: $doc) {
      id
    }
  }
`;

export const UPDATE_TRANSACTION = gql`
  ${TRANSACTIONS_FRAGMENT}
  mutation updateTransactionEntity($updatedDoc: TransactionInput!, $filter: TransactionInput!) {
    updateTransactionEntity(updatedDoc: $updatedDoc, filter: $filter) {
      ${spreadFragment(TRANSACTIONS_FRAGMENT)}
      transactionType {
        ${spreadFragment(TRANSACTION_TYPES_FRAGMENT)}
      }
    }
  }
`;

export const ASSIGN_TRANSACTION = gql`
  mutation assignTransaction($transaction: String!, $assigner: String!) {
    assignTransaction(transaction: $transaction, assigner: $assigner) {
      id
    }
  }
`;

export const REMOVE_ASSIGN_TRANSACTION = gql`
  mutation removeAssignTransaction($transaction: String!, $assigner: String!) {
    removeAssignTransaction(transaction: $transaction, assigner: $assigner) {
      id
    }
  }
`;

export const ASSIGN_SIGNATORY_TRANSACTION = gql`
  mutation assignSignatoriesToTransaction($transaction: String!, $signatoryIds: [String!]!) {
    assignSignatoriesToTransaction(transaction: $transaction, signatoryIds: $signatoryIds) {
      id
    }
  }
`;

export const DISASSOCIATE_SIGNATORY_TRANSACTION = gql`
  mutation disassociateSignatoriesFromTransaction($transaction: String!, $signatoryIds: [String!]!) {
    disassociateSignatoriesFromTransaction(transaction: $transaction, assigner: $signatoryIds) {
      id
    }
  }
`;

// export const CREATE_FILES = gql`
//   mutation createManyFileEntity($doc: [FileInput!]!) {
//     createManyFileEntity(doc: $doc) {
//       name
//     }
//   }
// `;
