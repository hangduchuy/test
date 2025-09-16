import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import NOTIFICATIONS_FRAGMENT from '../fragments/notifications';

export const GET_NOTIFICATIONS = gql`
  ${NOTIFICATIONS_FRAGMENT}
  query getNotifications($userId: String!) {
    getNotifications(id: $userId) {
      ${spreadFragment(NOTIFICATIONS_FRAGMENT)}
    }
  }
`;
