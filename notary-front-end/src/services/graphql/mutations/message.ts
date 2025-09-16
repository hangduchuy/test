import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import MESSAGE_FRAGMENT from '../fragments/message';

export const SEND_MESSAGE = gql`
  ${MESSAGE_FRAGMENT}
  mutation sendMessage($message: String!, $chatRoom: String!) {
    sendMessage(message: $message, chatRoom: $chatRoom) {
      ${spreadFragment(MESSAGE_FRAGMENT)}
    }
  }
`;

export const READ_MESSAGE = gql`
  mutation readMessages($chatRoom: String!) {
    readMessages(chatRoom: $chatRoom)
  }
`;
