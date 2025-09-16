import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import { baseFields } from '../commonFields';
import WORKTIMES_FRAGMENT from './worktimes';

const WORKDAYS_FRAGMENT = gql`
  ${WORKTIMES_FRAGMENT}
  fragment WorkdaysFragment on Workday {
    ${baseFields}
    day
    availability
    worktimes {
      ${spreadFragment(WORKTIMES_FRAGMENT)}
    }
  }
`;

export default WORKDAYS_FRAGMENT;
