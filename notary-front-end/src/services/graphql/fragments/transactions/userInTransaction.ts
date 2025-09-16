import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import { fullNameFields } from '../commonFields';
import SERVICE_TYPES_FRAGMENT from '../services';

const USER_IN_TRANSACTION_FRAGMENT = gql`
  ${SERVICE_TYPES_FRAGMENT}
  fragment UserInTransaction on User {
    ${fullNameFields}
    id
    company {
      id
      serviceTypes {
        ${spreadFragment(SERVICE_TYPES_FRAGMENT)}
      }
    }
  }
`;
export default USER_IN_TRANSACTION_FRAGMENT;
