import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import APPOINTMENTS_IN_TRANSACTIONS_FRAGMENT from '../appointments/appointmentsInTransactions';
import { baseFields } from '../commonFields';
import { PRICE_FRAGMENT } from '../price';
import TRANSACTION_TYPES_FRAGMENT from '../services/transactionTypes';
import SIGNATORY_FRAGMENT from '../user/signatory';
import USER_IN_TRANSACTION_FRAGMENT from './userInTransaction';

const TRANSACTIONS_FRAGMENT = gql`
  ${USER_IN_TRANSACTION_FRAGMENT}
  ${APPOINTMENTS_IN_TRANSACTIONS_FRAGMENT}
  ${TRANSACTION_TYPES_FRAGMENT}
  ${PRICE_FRAGMENT}
  ${SIGNATORY_FRAGMENT}
  fragment TransactionsFragment on Transaction {
    ${baseFields}
    status
    returnShippingAddress
    reference
    description
    requiredScanDoc
    appointments {
      ${spreadFragment(APPOINTMENTS_IN_TRANSACTIONS_FRAGMENT)}
    }
    assignedAppointmentSignatories {
      ${spreadFragment(SIGNATORY_FRAGMENT)}
    }
    isPaid
    transactionType {
    ${spreadFragment(TRANSACTION_TYPES_FRAGMENT)}
      serviceType {
        id
        name
      }
    }
    clientFee
    notaryGet
    createdBy {
      ${spreadFragment(USER_IN_TRANSACTION_FRAGMENT)}
    }
    assigners {
      ${spreadFragment(USER_IN_TRANSACTION_FRAGMENT)}
    }
    price{
      ${spreadFragment(PRICE_FRAGMENT)}
    }
  }
`;
export default TRANSACTIONS_FRAGMENT;
