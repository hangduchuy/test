import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import { baseFields } from '../commonFields';
import FILES_FRAGMENT from '../documents/files';
import USER_FOR_RATING_FRAGMENT from '../user/userForRating';

const RETURNED_DOCUMENT_FEEDBACKS_FRAGMENT = gql`
  ${FILES_FRAGMENT}
  ${USER_FOR_RATING_FRAGMENT}
  fragment ReturnedDocumentFeedbacksFragment on ReturnedDocumentFeedback {
    ${baseFields}
    status
    content
    user{
      ${spreadFragment(USER_FOR_RATING_FRAGMENT)}
    }
    files{
      ${spreadFragment(FILES_FRAGMENT)}
    }
  }
`;

export default RETURNED_DOCUMENT_FEEDBACKS_FRAGMENT;
