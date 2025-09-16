import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import COMPANY_FRAGMENT from '../fragments/company';

export const UPDATE_COMPANY = gql`
  ${COMPANY_FRAGMENT}
  mutation UpdateCompany($filter: CompanyInput!, $updatedDoc: CompanyInput!) {
    updateCompanyEntity(filter: $filter, updatedDoc: $updatedDoc) {
      ${spreadFragment(COMPANY_FRAGMENT)}
    }
  }
`;
