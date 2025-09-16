import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import APPOINTMENTS_IN_TRANSACTIONS_FRAGMENT from '../fragments/appointments/appointmentsInTransactions';
import TRANSACTION_APPOINTMENT_FRAGMENT from '../fragments/appointments/transactionAppointment';
import { baseFields, commonFileFields, fullNameFields } from '../fragments/commonFields';
import META_FRAGMENT from '../fragments/meta';
import TRANSACTION_TYPES_FRAGMENT from '../fragments/services/transactionTypes';
import TRANSACTIONS_FRAGMENT from '../fragments/transactions';
import TRANSACTION_FRAGMENT from '../fragments/transactions/transaction';
import SIGNATORY_FRAGMENT from '../fragments/user/signatory';

export const GET_TRANSACTION = gql`
  ${TRANSACTION_FRAGMENT}
  ${SIGNATORY_FRAGMENT}
  ${TRANSACTION_APPOINTMENT_FRAGMENT}
  query findOneTransactionEntity($id: String) {
    findOneTransactionEntity(id: $id) {
      ${spreadFragment(TRANSACTION_FRAGMENT)}
      assignedAppointmentSignatories {
        ${spreadFragment(SIGNATORY_FRAGMENT)}
      }
      appointments {
        ${spreadFragment(TRANSACTION_APPOINTMENT_FRAGMENT)}
      }
      signatories{
        ${spreadFragment(SIGNATORY_FRAGMENT)}
      }
      documents {
        id
        details
        subType
        files {
          ${commonFileFields}
          type
          extension
        }
      }
    }
  }
`;

export const GET_TRANSACTIONS = gql`
  ${APPOINTMENTS_IN_TRANSACTIONS_FRAGMENT}
  ${META_FRAGMENT}
  query findTransactions(
    $pagination: PageOptionsDto
    $order: TransactionSortFields
    $query: String
    $withoutNotary: Boolean
    $locationIds: [String!]
    $onlyMine: Boolean
  ) {
    findTransactionEntity(
      pagination: $pagination
      order: $order
      query: $query
      withoutNotary: $withoutNotary
      locationIds: $locationIds
      onlyMine: $onlyMine
    ) {
      data {
        ${baseFields}
        reference
        description
        clientFee
        createdBy {
          id
          ${fullNameFields}
        }
        assigners {
          id
          ${fullNameFields}
        }
        assignedAppointmentSignatories {
          id
          ${fullNameFields}
        }

        appointments {
          ${spreadFragment(APPOINTMENTS_IN_TRANSACTIONS_FRAGMENT)}
        }
      }
      meta {
        ${spreadFragment(META_FRAGMENT)}
      }
    }
  }
`;

// DEPRECATED: A really expensive query, shouldn't be used. Keep it around just in case
export const GET_TRANSACTIONS_WITH_FULL_DETAILS = gql`
  ${TRANSACTIONS_FRAGMENT}
  ${TRANSACTION_TYPES_FRAGMENT}
  ${META_FRAGMENT}
  query findTransactions(
    $pagination: PageOptionsDto
    $order: TransactionSortFields
    $query: String
    $withoutNotary: Boolean
    $locationIds: [String!]
    $onlyMine: Boolean
  ) {
    findTransactionEntity(
      pagination: $pagination
      order: $order
      query: $query
      withoutNotary: $withoutNotary
      locationIds: $locationIds
      onlyMine: $onlyMine
    ) {
      data {
        ${spreadFragment(TRANSACTIONS_FRAGMENT)}
        transactionType {
          ${spreadFragment(TRANSACTION_TYPES_FRAGMENT)}
        }
        documents {
          id
          details
          files {
            ${commonFileFields}
          }
        }
      }
      meta {
        ${spreadFragment(META_FRAGMENT)}
      }
    }
  }
`;

// DEPRECATED: Linked to a no-longer-used component. Keep it for possible future use.
export const GET_TRANSACTIONS_MINIMAL_FOR_CLONING = gql`
  query findTransactions(
    $pagination: PageOptionsDto
    $order: TransactionSortFields
    $query: String
    $withoutNotary: Boolean
    $status: trans_status_enum
  ) {
    findTransactionEntity(
      pagination: $pagination
      order: $order
      query: $query
      withoutNotary: $withoutNotary
      status: $status
    ) {
      data {
        id
        reference
        description
        transactionType {
          id
          name
        }
      }
    }
  }
`;
