import { gql } from '@apollo/client';

export const CREATE_NEGOTIATION = gql`
  mutation createNegotiationEntity($doc: NegotiationInput!) {
    createNegotiationEntity(doc: $doc) {
      id
    }
  }
`;
