import { gql } from '@apollo/client';

const LOCATION_FRAGMENT = gql`
  fragment LocationFragment on Location {
    id
    name
    address
  }
`;

export default LOCATION_FRAGMENT;
