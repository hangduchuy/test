import { gql } from '@apollo/client';

import { addressFields } from '../commonFields';

const ADDRESS_FRAGMENT = gql`
  fragment AddressFragmentFragment on User {
    ${addressFields}
  }
`;

export default ADDRESS_FRAGMENT;
