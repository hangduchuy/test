import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import SIGNED_URLS_FRAGMENT from '../fragments/signedUrls';

export const GET_MANY_SIGNED_URLS = gql`
  ${SIGNED_URLS_FRAGMENT}
  query getManySignedUrls($fileList: [SignedUrlFileInput!]!) {
    getManySignedUrls(fileList: $fileList) {
      ${spreadFragment(SIGNED_URLS_FRAGMENT)}
    }
  }
`;
