import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import TRANSACTION_PRICES_FRAGMENT from './transactionPrices';

const TRANSACTION_TYPES_FRAGMENT = gql`
  ${TRANSACTION_PRICES_FRAGMENT}
  fragment TransactionTypesFragment on TransactionType {
    id
    description
    name
    configs
    defaultPrice {
      ${spreadFragment(TRANSACTION_PRICES_FRAGMENT)}
    }
  }
`;

export const TRANSACTION_TYPES_WITH_PERSONAL_PRICE_FRAGMENT = gql`
  ${TRANSACTION_PRICES_FRAGMENT}
  fragment TransactionTypesWithPersonalPriceFragment on TransactionType {
    id
    description
    name
    configs
    defaultPrice {
      ${spreadFragment(TRANSACTION_PRICES_FRAGMENT)}
    }
  }
`;

export default TRANSACTION_TYPES_FRAGMENT;
