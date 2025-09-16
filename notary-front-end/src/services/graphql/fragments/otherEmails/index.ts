import { gql } from '@apollo/client';

import { baseFields } from '../commonFields';

const OTHER_EMAILS_FRAGMENT = gql`
  fragment OtherEmailsFragment on Email {
    ${baseFields}
    address
    type
  }
`;

export default OTHER_EMAILS_FRAGMENT;
