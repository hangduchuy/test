import { gql } from '@apollo/client';

const DOC_SHIPPING_ADDRESS_FRAGMENT = gql`
  fragment DocShippingAddressFragment on User {
    docShippingAddress
  }
`;

export default DOC_SHIPPING_ADDRESS_FRAGMENT;
