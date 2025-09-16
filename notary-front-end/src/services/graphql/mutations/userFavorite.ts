import { gql } from '@apollo/client';

export const FAVORS_PARTNER = gql`
  mutation favorsPartner($doc: UserFavoriteInput!) {
    favorsPartner(doc: $doc) {
      id
    }
  }
`;
export const CANCEL_FAVORS_PARTNER = gql`
  mutation cancelFavorsPartner($favoredUser: String!) {
    cancelFavorsPartner(favoredUser: $favoredUser)
  }
`;
