import { gql } from '@apollo/client';

const WORKTIMES_FRAGMENT = gql`
  fragment WorktimesFragment on Worktime {
    id
    from
    to
  }
`;

export default WORKTIMES_FRAGMENT;
