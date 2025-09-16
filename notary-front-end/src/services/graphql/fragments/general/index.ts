import { gql } from '@apollo/client';

import { baseFields, fullNameFields } from '../commonFields';

export const generalFields = `
  email
  ${fullNameFields}
  status
  role
  isVerified
  ableScanDoc
  mainLocation {
    id
    name
  }
`;

const GENERAL_FIELDS_FRAGMENT = gql`
  fragment GeneralFieldsFragment on User {
    ${baseFields}
    ${generalFields}
  }
`;

export default GENERAL_FIELDS_FRAGMENT;
