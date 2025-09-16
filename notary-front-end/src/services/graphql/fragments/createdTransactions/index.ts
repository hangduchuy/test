import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import TRANSACTIONS_FRAGMENT from '../transactions';

const ASSIGNED_TRANSACTIONS_FRAGMENT = gql`
  ${TRANSACTIONS_FRAGMENT}
  fragment AssignedTransactionsFragment on User {
    assignedTransactions {
      ${spreadFragment(TRANSACTIONS_FRAGMENT)}
    }
  }
`;
export default ASSIGNED_TRANSACTIONS_FRAGMENT;
