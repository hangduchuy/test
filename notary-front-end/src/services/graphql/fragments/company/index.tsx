import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import SERVICE_TYPES_FRAGMENT from '../services';

const COMPANY_FRAGMENT = gql`
  ${SERVICE_TYPES_FRAGMENT}
  fragment CompanyFragment on Company {
    id
    name
    address
    serviceTypes {
      ${spreadFragment(SERVICE_TYPES_FRAGMENT)}
    }
  }
`;

export default COMPANY_FRAGMENT;
