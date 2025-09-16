import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import ADDRESS_FRAGMENT from '../fragments/address';
import { clientFeeFields, fullNameFields, notaryGetFields } from '../fragments/commonFields';
import CONTACTS_FRAGMENT from '../fragments/contacts';
import GENERAL_FIELDS_FRAGMENT from '../fragments/general';
import META_FRAGMENT from '../fragments/meta';
import ASSIGNED_SIGNATORIES_FRAGMENT from '../fragments/user/signatory';

export const GET_SINGLE_INVOICE = gql`
  ${CONTACTS_FRAGMENT}
  ${ASSIGNED_SIGNATORIES_FRAGMENT}
  query findOneInvoiceEntity($id: String, $hasBalance: Boolean) {
    findOneInvoiceEntity(id: $id, hasBalance: $hasBalance) {
      id
      invoiceId
      paid
      total
      balance
      createdAt
      type
      payments {
        id
        method
        reference
        createdAt
        amount
        updatedAt
      }
      invoiceDetails {
        id
        createdAt
        fee
        appointment {
          id
          transaction {
            id
            assignedAppointmentSignatories {
              ${spreadFragment(ASSIGNED_SIGNATORIES_FRAGMENT)}
            }
          }
          date
          type
          ${clientFeeFields}
          ${notaryGetFields}
          notary {
            ${fullNameFields}
          }
        }
      }
      transaction {
        id
      }
    }
  }
`;

export const GET_INVOICES = gql`
  ${CONTACTS_FRAGMENT}
  ${META_FRAGMENT}
  ${ASSIGNED_SIGNATORIES_FRAGMENT}
  query findInvoiceEntity($target: String, $hasBalance: Boolean, $order: InvoiceSortFields) {
    findInvoiceEntity(target: $target, hasBalance: $hasBalance, order: $order) {
      data {
        id
        invoiceId
        paid
        total
        balance
        createdAt
        type
        payments {
          id
          method
          reference
          createdAt
          amount
        }
        invoiceDetails {
          id
          createdAt
          fee
          appointment {
            id
            transaction {
              id
              assignedAppointmentSignatories {
                 ${spreadFragment(ASSIGNED_SIGNATORIES_FRAGMENT)}
              }
            }
            date
            type
            ${clientFeeFields}
            ${notaryGetFields}
            notary {
              ${fullNameFields}
            }
          }
        }
        transaction {
          id
        }
        notary {
          ${fullNameFields}
          id
        }
        company {
          name
          id
        }
      }
      meta {
        ${spreadFragment(META_FRAGMENT)}
      }
    }
  }
`;

export const GET_COMPANY_WITH_NOTARY = gql`
  ${GENERAL_FIELDS_FRAGMENT}
  ${ADDRESS_FRAGMENT}
  query getNotaryAndCompanyForInvoice($target: String) {
    findOneUserEntity(id: $target) {
      ${spreadFragment(GENERAL_FIELDS_FRAGMENT)}
      ${spreadFragment(ADDRESS_FRAGMENT)}
      appointmentCount
      # total
      # balance
      # paid
    }
    findOneCompanyEntity(id: $target) {
      id
      name
      address
      appointmentCount
      # total
      # paid
      # balance
      avatar {
        id
        thumbnailPipeFrom
        pipeFrom
      }
    }
  }
`;
