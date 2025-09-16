import { gql } from '@apollo/client';

import { baseFields } from '../commonFields';

const FILES_FRAGMENT = gql`
  fragment FilesFragment on File {
   ${baseFields}
    name
    thumbnailPipeFrom
    pipeFrom
    details
    type
    extension
    size
  }
`;

export default FILES_FRAGMENT;
