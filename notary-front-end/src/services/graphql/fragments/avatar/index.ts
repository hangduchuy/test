import { gql } from '@apollo/client';

const AVATAR_FRAGMENT = gql`
  fragment AvatarFragment on File {
    id
    thumbnailPipeFrom
    pipeFrom
  }
`;

export default AVATAR_FRAGMENT;
