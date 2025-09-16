import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import { fullNameFields } from '../fragments/commonFields';
import META_FRAGMENT from '../fragments/meta';

export const GET_LOGGER = gql`
  ${META_FRAGMENT}
  query getLogger(
    $transaction: String
    $user: String
    $activityType: ActivityLogEnum
    $pagination: PageOptionsDto
    $order: LoggerSortFields
  ) {
    findLoggerEntity(
      transaction: $transaction
      user: $user
      activityType: $activityType
      pagination: $pagination
      order: $order
    ) {
      data {
        id
        createdAt
        details
        activityType
        user {
          id
          ${fullNameFields}
          avatar {
            id
            thumbnailPipeFrom
          }
          role
        }
      }
      meta {
        ${spreadFragment(META_FRAGMENT)}
      }
    }
  }
`;
