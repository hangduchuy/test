import { gql } from '@apollo/client';

import { clientFeeFields, notaryGetFields } from '../commonFields';

const TRANSACTION_PRICES_FRAGMENT = gql`
  fragment TransactionPricesFragment on PriceSetting {
    ${clientFeeFields}
    ${notaryGetFields}
    notaryFeePercentage
  }
`;

export default TRANSACTION_PRICES_FRAGMENT;
