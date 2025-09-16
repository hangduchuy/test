import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import META_FRAGMENT from '../fragments/meta';
import TRANSACTION_TYPES_FRAGMENT from '../fragments/services/transactionTypes';

export const GET_TRANSACTION_TYPES = gql`
  ${TRANSACTION_TYPES_FRAGMENT}
  ${META_FRAGMENT}
  query findSTransactionTypes($pagination: PageOptionsDto) {
    findSTransactionTypeEntity(pagination: $pagination) {
      data {
        ${spreadFragment(TRANSACTION_TYPES_FRAGMENT)}
      }
      meta {
        ${spreadFragment(META_FRAGMENT)}
      }
    }
  }
`;

export const GET_SINGLE_TRANSACTION_TYPE = gql`
  ${TRANSACTION_TYPES_FRAGMENT}
  query findOneTransactionTypeEntity($id: String) {
    findOneTransactionTypeEntity(id: $id) {
      ${spreadFragment(TRANSACTION_TYPES_FRAGMENT)}
    }
  }
`;

export const GET_SPECIFIC_TRANSACTION_TYPE_BY_USER = gql`
  query findTransactionTypeEntity($pagination: PageOptionsDto) {
    findTransactionTypeEntity(pagination: $pagination) {
      data {
        id
      }
    }
  }
`;
