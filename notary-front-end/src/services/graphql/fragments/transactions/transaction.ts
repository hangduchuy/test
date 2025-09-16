import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import AVATAR_FRAGMENT from '../avatar';
import { baseFields, fullNameFields } from '../commonFields';
import { PRICE_FRAGMENT } from '../price';
import TRANSACTION_TYPES_FRAGMENT from '../services/transactionTypes';

const TRANSACTION_FRAGMENT = gql`
  ${TRANSACTION_TYPES_FRAGMENT}
  ${PRICE_FRAGMENT}
  ${AVATAR_FRAGMENT}
  fragment TransactionsFragment on Transaction {
    ${baseFields}
    status
    returnShippingAddress
    reference
    description
    requiredScanDoc
    isPaid
    transactionType {
     ${spreadFragment(TRANSACTION_TYPES_FRAGMENT)}
      serviceType {
        id
        name
      }
    }
    clientFee
    notaryGet
    createdBy {
      id
      ${fullNameFields}
      avatar {
      ${spreadFragment(AVATAR_FRAGMENT)}
      }
    }
    assigners {
      id
      ${fullNameFields}
      avatar {
      ${spreadFragment(AVATAR_FRAGMENT)}
      }
    }
    price{
      ${spreadFragment(PRICE_FRAGMENT)}
    }
    location{
        id
        name
        address
    }
  }
`;
export default TRANSACTION_FRAGMENT;
