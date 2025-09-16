import { gql } from '@apollo/client';

import { baseFields, fullNameFields } from '../commonFields';

const MESSAGE_FRAGMENT = gql`
  fragment MessageFragment on Message {
    ${baseFields}
    status
    message
    from {
      id
      ${fullNameFields}
      avatar {
        id
        thumbnailPipeFrom
      }
    }
    chatRoom {
      id
    }
    #   appointment {
    #     id
    #     description
    #     date
    #   }
    # }
  }
`;

export default MESSAGE_FRAGMENT;
