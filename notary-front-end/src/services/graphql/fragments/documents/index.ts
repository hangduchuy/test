import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import { baseFields } from '../commonFields';
import FILES_FRAGMENT from './files';

const DOCUMENTS_FRAGMENT = gql`
  ${FILES_FRAGMENT}
  fragment DocumentsFragment on Document {
    ${baseFields}
    status
    type
    details
    files {
      ${spreadFragment(FILES_FRAGMENT)}
    }
  }
`;

export default DOCUMENTS_FRAGMENT;
