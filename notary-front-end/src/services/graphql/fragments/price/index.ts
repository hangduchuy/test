import { gql } from '@apollo/client';

export const PRICE_FRAGMENT = gql`
  fragment PriceFragment on Price {
    id
    notaryInPersonOffer
    notaryRONOffer
    systemInPersonFee
    systemRONFee
    notaryFeePercentage
  }
`;
