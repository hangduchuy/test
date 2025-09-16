import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import APPOINTMENTS_FRAGMENT from '../appointments';
import { baseFields } from '../commonFields';
import FILES_FRAGMENT from '../documents/files';
import RETURNED_DOCUMENT_FEEDBACKS_FRAGMENT from '../returnedDocumentFeedbacks/returnedDocumentFeedback';

const RETURNED_DOCUMENTS_FRAGMENT = gql`
  ${FILES_FRAGMENT}
  ${APPOINTMENTS_FRAGMENT}
  ${RETURNED_DOCUMENT_FEEDBACKS_FRAGMENT}
  fragment ReturnDocumentsFragment on NotaryUploadDocument {
    ${baseFields}
    details
    statusUpdatedAt
    status
    feedback{
      ${spreadFragment(RETURNED_DOCUMENT_FEEDBACKS_FRAGMENT)}
    }
    file {
      ${spreadFragment(FILES_FRAGMENT)}
    }
    appointment{
        ${spreadFragment(APPOINTMENTS_FRAGMENT)}
    }
    allVersion
  }
`;

export default RETURNED_DOCUMENTS_FRAGMENT;
