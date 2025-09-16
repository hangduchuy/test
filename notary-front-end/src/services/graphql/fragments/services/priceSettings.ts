import { gql } from '@apollo/client';

import { clientFeeFields, notaryGetFields, priceFields } from '../commonFields';

const PRICE_SETTINGS_FRAGMENT = gql`
  fragment PriceSettingsFragment on PriceSetting {
    ${priceFields}
    ${clientFeeFields}
    ${notaryGetFields}
    notaryFeePercentage
    # user {
    #   id
    #   firstName
    #   lastName
    #   role
    #   # avatar {
    #   #   thumbnailPipeFrom
    #   # }
    # }
  }
`;

export default PRICE_SETTINGS_FRAGMENT;
