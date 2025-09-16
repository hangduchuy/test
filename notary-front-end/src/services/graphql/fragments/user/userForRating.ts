import { gql } from '@apollo/client';

import { fullNameFields } from '../commonFields';

const USER_FOR_RATING_FRAGMENT = gql`
  fragment UserForRatingFragment on User {
    id
    ${fullNameFields}
    email
    role
    company {
      name
    }
    otherEmails {
      address
    }
    contacts {
      number
      numberType
      type
    }
    avatar {
      thumbnailPipeFrom
      pipeFrom
    }
    city
    state
  }
`;

export default USER_FOR_RATING_FRAGMENT;
