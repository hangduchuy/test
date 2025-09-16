import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import META_FRAGMENT from '../fragments/meta';
import SERVICE_TYPES_FRAGMENT, { SERVICE_TYPES_BY_USER_FRAGMENT } from '../fragments/services';

export const GET_SERVICE_TYPES = gql`
  ${SERVICE_TYPES_FRAGMENT}
  ${META_FRAGMENT}
  query findServiceTypes($pagination: PageOptionsDto, $order: ServiceTypeSortFields) {
    findServiceTypeEntity(pagination: $pagination, order: $order) {
      data {
        ${spreadFragment(SERVICE_TYPES_FRAGMENT)}
      }
      meta {
        ${spreadFragment(META_FRAGMENT)}
      }
    }
  }
`;

export const GET_SERVICE_TYPE_BY_USER = gql`
  ${SERVICE_TYPES_BY_USER_FRAGMENT}
  ${META_FRAGMENT}
  query getServiceTypeByClientCompany($pagination: PageOptionsDto, $order: ServiceTypeSortFields, $companyId: String) {
    findServiceTypeByClientCompany(pagination: $pagination, order: $order, companyId: $companyId) {
      data {
        ${spreadFragment(SERVICE_TYPES_BY_USER_FRAGMENT)}
      }
      meta {
        ${spreadFragment(META_FRAGMENT)}
      }
    }
  }
`;

export const GET_ONE_SERVICE_TYPE = gql`
  ${SERVICE_TYPES_FRAGMENT}
  query findOneServiceTypeEntity($id: String) {
    findOneServiceTypeEntity(id: $id) {
      ${spreadFragment(SERVICE_TYPES_FRAGMENT)}
    }
  }
`;
