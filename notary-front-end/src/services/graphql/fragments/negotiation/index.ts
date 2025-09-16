import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import { baseFields } from '../commonFields';
import USER_FOR_RATING_FRAGMENT from '../user/userForRating';

const NEGOTIATION_FRAGMENT = gql`
  ${USER_FOR_RATING_FRAGMENT}
  fragment NegotiationFragment on Negotiation {
    ${baseFields}
    status
    desiredPrice
    message
    user{
      ${spreadFragment(USER_FOR_RATING_FRAGMENT)}
    }
  }
`;

export default NEGOTIATION_FRAGMENT;
