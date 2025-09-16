import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import { baseFields } from '../fragments/commonFields';
import USER_FOR_RATING_FRAGMENT from '../fragments/user/userForRating';

export const GET_WISH_LIST = gql`
  ${USER_FOR_RATING_FRAGMENT}
  query findFavoriteUsers{
    findFavoriteUsers{
      ${baseFields}
      favoredUser {
        ${spreadFragment(USER_FOR_RATING_FRAGMENT)}
      }
    }
  }
  `;
