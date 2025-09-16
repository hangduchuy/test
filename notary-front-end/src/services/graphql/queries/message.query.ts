import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import CHATROOM_FRAGMENT from '../fragments/chatRoom';
import MESSAGE_FRAGMENT from '../fragments/message';
import META_FRAGMENT from '../fragments/meta';

export const GET_MESSAGES = gql`
  ${MESSAGE_FRAGMENT}
  ${META_FRAGMENT}
  query getMessages($chatRoom: String, $pagination: PageOptionsDto, $toTime: String) {
    getMessages(chatRoom: $chatRoom, pagination: $pagination, toTime: $toTime) {
      data {
        ${spreadFragment(MESSAGE_FRAGMENT)}
      }
      meta {
        ${spreadFragment(META_FRAGMENT)}
      }
    }
  }
`;

export const READ_MESSAGES = gql`
  query readMessages($target: String!) {
    readMessages(target: $target)
  }
`;

export const GET_CONVERSATIONS = gql`
  ${MESSAGE_FRAGMENT}
  ${META_FRAGMENT}
  query getConversations($pagination: PageOptionsDto) {
    getConversations(pagination: $pagination) {
      data {
        ${spreadFragment(MESSAGE_FRAGMENT)}
        unreadMessagesCount
      }
      meta {
        ${spreadFragment(META_FRAGMENT)}
      }
    }
  }
`;

export const GET_CHATROOM = gql`
  ${CHATROOM_FRAGMENT}
  query getChatRoom($transaction: String) {
    getChatRoomConversations(transaction: $transaction) {
      data {
        ${spreadFragment(CHATROOM_FRAGMENT)}
      }
    }
  }
`;
