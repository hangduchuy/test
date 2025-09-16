import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import { baseFields, clientFeeFields } from '../commonFields';
import TRANSACTION_TYPES_FRAGMENT from './transactionTypes';

const SERVICE_TYPE_PRICES_FRAGMENT = gql`
  fragment ServiceTypePricesFragment on PriceSetting {
    ${clientFeeFields}
    notaryFeePercentage
  }
`;

const SERVICE_TYPES_FRAGMENT = gql`
  ${SERVICE_TYPE_PRICES_FRAGMENT}
  ${TRANSACTION_TYPES_FRAGMENT}
  fragment ServiceTypesFragment on ServiceType {
      ${baseFields}
      name
      description
      defaultPrice {
        ${spreadFragment(SERVICE_TYPE_PRICES_FRAGMENT)}
      }
      transactionTypes {
        ${spreadFragment(TRANSACTION_TYPES_FRAGMENT)}
    }
  }
`;

export const SERVICE_TYPES_BY_USER_FRAGMENT = gql`
  ${SERVICE_TYPE_PRICES_FRAGMENT}
  ${TRANSACTION_TYPES_FRAGMENT}
  fragment ServiceTypesByUserFragment on ServiceType {
      ${baseFields}
      name
      description
      defaultPrice {
        ${spreadFragment(SERVICE_TYPE_PRICES_FRAGMENT)}
      }
      transactionTypesByClientCompany(companyId: $companyId){
        ${spreadFragment(TRANSACTION_TYPES_FRAGMENT)}
      }
  }
`;

export default SERVICE_TYPES_FRAGMENT;
