import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import { fullNameFields } from '../fragments/commonFields';
import META_FRAGMENT from '../fragments/meta';

export const GET_COMPANY_LOCATION = gql`
  ${META_FRAGMENT}
  query findLocation($query: String, $pagination: PageOptionsDto) {
    findLocationEntity(query: $query, pagination: $pagination) {
      data {
        id
        name
        address
        number
        returnShippingAccount
        usersLocations {
          id
          clientPermission
          manageUsersPermission
          user {
            id
            ${fullNameFields}
            avatar {
              id
              thumbnailPipeFrom
            }
          }
        }
      }
      meta {
        ${spreadFragment(META_FRAGMENT)}
      }
    }
  }
`;
