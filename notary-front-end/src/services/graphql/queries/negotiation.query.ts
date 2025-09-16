import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import META_FRAGMENT from '../fragments/meta';
import NEGOTIATION_FRAGMENT from '../fragments/negotiation';

export const GET_NEGOTIATIONS_IN_NOTARY_ASSIGNMENTS = gql`
  ${NEGOTIATION_FRAGMENT}
  ${META_FRAGMENT}
  query findNegotiationsInNotaryAssignment($assignmentId: String!,$order:NegotiationSortFields,$pagination: PageOptionsDto) {
    findNegotiationsInNotaryAssignment(assignmentId: $assignmentId,order:$order,pagination:$pagination){
       data{ 
        ${spreadFragment(NEGOTIATION_FRAGMENT)}
        }
       meta {
        ${spreadFragment(META_FRAGMENT)}
      }
    }
  }
`;

export const GET_NEGOTIATION = gql`
  ${NEGOTIATION_FRAGMENT}
  query findOneNegotiationEntity($assignmentId: String,$order:NegotiationSortFields) {
    findOneNegotiationEntity(assignment: $assignmentId,order:$order){
      ${spreadFragment(NEGOTIATION_FRAGMENT)}
    }
  }
`;
