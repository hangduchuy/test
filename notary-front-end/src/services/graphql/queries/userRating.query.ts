import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import { baseFields } from '../fragments/commonFields';
import META_FRAGMENT from '../fragments/meta';
import USER_FOR_RATING_FRAGMENT from '../fragments/user/userForRating';

export const GET_RATINGS_BY_RATED_USER_ID = gql`
  ${USER_FOR_RATING_FRAGMENT}
  ${META_FRAGMENT}
  query getRatingsByRatedUserId($ratedUserId: String!, $pagination: PageOptionsDto) {
    getUserRatingByRatedUserId(ratedUserId: $ratedUserId, pagination: $pagination) {
      data {
        ${baseFields}
        raterUser {
          ${spreadFragment(USER_FOR_RATING_FRAGMENT)}
        }
        review
        rating
      }
      average
      meta {
        ${spreadFragment(META_FRAGMENT)}
      }
    }
  }
`;
export const GET_RATING = gql`
  ${USER_FOR_RATING_FRAGMENT}
  query getRating($appointmentId: String) {
    findOneUserRatingEntity(appointmentId: $appointmentId) {
      ${baseFields}
      raterUser {
        ${spreadFragment(USER_FOR_RATING_FRAGMENT)}
      }
      review
      rating
    }
  }
`;
