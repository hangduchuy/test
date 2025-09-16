import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import META_FRAGMENT from '../fragments/meta';
import PRICE_SETTINGS_FRAGMENT from '../fragments/services/priceSettings';

export const GET_PRICE_SETTINGS = gql`
  ${PRICE_SETTINGS_FRAGMENT}
  ${META_FRAGMENT}
  query findPriceSettings($pagination: PageOptionsDto) {
    findPriceEntity(pagination: $pagination) {
      data {
        ${spreadFragment(PRICE_SETTINGS_FRAGMENT)}
      }
      meta {
        ${spreadFragment(META_FRAGMENT)}
      }
    }
  }
`;

export const GET_SINGLE_PRICE_SETTING = gql`
  ${PRICE_SETTINGS_FRAGMENT}
  query findOnePriceEntity($id: String) {
    findOnePriceEntity(id: $id) {
      ${spreadFragment(PRICE_SETTINGS_FRAGMENT)}
    }
  }
`;
