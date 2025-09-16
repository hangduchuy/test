import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import { fullNameFields } from '../commonFields';
import CONTACTS_FRAGMENT from '../contacts';

const SIGNATORY_FRAGMENT = gql`
${CONTACTS_FRAGMENT}
fragment AssignedSignatoriesFragment on User {
    id
    email
    ${fullNameFields}
    
    avatar {
      id
      thumbnailPipeFrom
    }

    contacts {
      ${spreadFragment(CONTACTS_FRAGMENT)}
    }
}
`;
export default SIGNATORY_FRAGMENT;
