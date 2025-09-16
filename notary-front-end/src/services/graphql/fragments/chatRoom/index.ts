import { gql } from '@apollo/client';

import { fullNameFields } from '../commonFields';

const CHATROOM_FRAGMENT = gql`
  fragment ChatRoomFragment on ChatRoom {
    id
    createdAt
    lastMessage {
      id
      message
      createdAt
      from {
        id
        ${fullNameFields}
        avatar {
          id
          thumbnailPipeFrom
        }
      }
    }
    appointment {
      notary {
        id
        ${fullNameFields}
        avatar {
          id
          thumbnailPipeFrom
        }
      }
      assignedSignatories{
        id
      }
      id
      description
      date
    }
    chatRelations {
      id
      user {
        avatar {
          id
          thumbnailPipeFrom
        }
        id
        ${fullNameFields}
      }
      leftTime
    }
  }
`;

export default CHATROOM_FRAGMENT;
