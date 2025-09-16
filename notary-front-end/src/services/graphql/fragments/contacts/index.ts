import { gql } from '@apollo/client';

const CONTACTS_FRAGMENT = gql`
  fragment ContactsFragment on Contact {
    id
    number
    numberType
    type
  }
`;

export default CONTACTS_FRAGMENT;
