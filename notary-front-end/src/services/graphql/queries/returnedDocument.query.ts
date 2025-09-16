import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import RETURNED_DOCUMENTS_FRAGMENT from '../fragments/returnedDocuments';

export const GET_RETURNED_DOCUMENT = gql`
  ${RETURNED_DOCUMENTS_FRAGMENT}
  query findOneReturnedDocument($appointmentId: String!, $version: Float) {
    findOneReturnedDocument(appointment: $appointmentId, version: $version) {
      ${spreadFragment(RETURNED_DOCUMENTS_FRAGMENT)}
    }
  }
`;
