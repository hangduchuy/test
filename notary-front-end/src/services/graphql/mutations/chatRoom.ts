import { gql } from '@apollo/client';

export const LEAVE_CHAT = gql`
  mutation leaveChatRoom($roomId: String!) {
    leaveChatRoom(roomId: $roomId) {
      leftTime
    }
  }
`;

export const JOIN_CHAT = gql`
  mutation joinChatRoom($roomId: String!) {
    joinChatRoom(roomId: $roomId) {
      leftTime
    }
  }
`;
