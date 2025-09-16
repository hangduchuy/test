import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import PRICE_SETTINGS_FRAGMENT from '../fragments/services/priceSettings';

// eslint-disable-next-line import/prefer-default-export
export const CREATE_PRICE_SETTING = gql`
  ${PRICE_SETTINGS_FRAGMENT}
  mutation createPriceEntity($doc: PriceSettingInput!) {
    createPriceEntity(doc: $doc) {
      ${spreadFragment(PRICE_SETTINGS_FRAGMENT)}
    }
  }
`;

export const UPDATE_PRICE_SETTING = gql`
  ${PRICE_SETTINGS_FRAGMENT}
  mutation updatePriceEntity($updatedDoc: PriceSettingInput!, $filter: PriceSettingInput!) {
    updatePriceEntity(updatedDoc: $updatedDoc, filter: $filter) {
      ${spreadFragment(PRICE_SETTINGS_FRAGMENT)}
    }
  }
`;

export const DELETE_PRICE_SETTING = gql`
  mutation deletePriceEntity($id: String!) {
    deletePriceEntity(id: $id) {
      message
    }
  }
`;

export const UPDATE_MANY_PRICE_SETTING = gql`
  ${PRICE_SETTINGS_FRAGMENT}
  mutation updateManyPriceEntity($updatedDoc: [PriceSettingInput!]!, $filter: [PriceSettingInput!]!) {
    updateManyPriceEntity(updatedDoc: $updatedDoc, filter: $filter) {
      ${spreadFragment(PRICE_SETTINGS_FRAGMENT)}
    }
  }
`;
