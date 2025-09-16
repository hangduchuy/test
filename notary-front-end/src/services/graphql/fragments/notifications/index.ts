import { gql } from '@apollo/client';

import { baseFields } from '../commonFields';

const NOTIFICATIONS_FRAGMENT = gql`
  fragment NotificationsFragment on Notification {
    ${baseFields}
    status
    title
    description
    sender
    link
    receiver
    type
    scope
    data
  }
`;

export default NOTIFICATIONS_FRAGMENT;
