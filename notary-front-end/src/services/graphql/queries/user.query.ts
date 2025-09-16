import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import ADDRESS_FRAGMENT from '../fragments/address';
import WORKDAYS_FRAGMENT from '../fragments/availabilities/workdays';
import AVATAR_FRAGMENT from '../fragments/avatar';
import { addressFields, fullNameFields, priceFields } from '../fragments/commonFields';
import CONTACTS_FRAGMENT from '../fragments/contacts';
import DOCUMENTS_FRAGMENT from '../fragments/documents';
import GENERAL_FIELDS_FRAGMENT, { generalFields } from '../fragments/general';
import META_FRAGMENT from '../fragments/meta';
import { TRANSACTION_TYPES_WITH_PERSONAL_PRICE_FRAGMENT } from '../fragments/services/transactionTypes';
import USER_FRAGMENT from '../fragments/user';

export const GET_SINGLE_USER = gql`
  ${USER_FRAGMENT}
  query getUser($email: String, $id: String) {
    findOneUserEntity(email: $email, id: $id) {
      ${spreadFragment(USER_FRAGMENT)}
    }
  }
`;

export const GET_SINGLE_SIGNATORY = gql`
  ${AVATAR_FRAGMENT}
  ${CONTACTS_FRAGMENT}
  query getSignatory($email: String!) {
    findOneSignatory(email: $email) {
      id
      email
      firstName
      lastName
      contacts {
       ${spreadFragment(CONTACTS_FRAGMENT)}
      }
      avatar {
        ${spreadFragment(AVATAR_FRAGMENT)}
      }
    }
  }
`;

export const GET_USERS = gql`
  ${GENERAL_FIELDS_FRAGMENT}
  ${ADDRESS_FRAGMENT}
  ${META_FRAGMENT}
  query getUsersWithRole(
    $pagination: PageOptionsDto
    $status: StatusType
    $role: RoleType
    $isVerified: Boolean
    $order: UserSortFields
    $query: String
    $state: String
    $locationIds: [String!]
  ) {
    findUserEntityWithRole(
      pagination: $pagination
      order: $order
      status: $status
      role: $role
      isVerified: $isVerified
      query: $query
      state: $state
      locationIds: $locationIds
    ) {
      data {
        ${spreadFragment(GENERAL_FIELDS_FRAGMENT)}
        ${spreadFragment(ADDRESS_FRAGMENT)}
        inviteUrl
        companyRole
      }
      meta {
        ${spreadFragment(META_FRAGMENT)}
      }
    }
  }
`;

export const GET_TRANSACTION_ASSIGNERS = gql`
  ${GENERAL_FIELDS_FRAGMENT}
  ${META_FRAGMENT}
  query getTransactionAssigners(
    $pagination: PageOptionsDto
    $status: StatusType
    $role: RoleType
    $order: UserSortFields
    $query: String
    $sortAssignedTransaction: String
    $mainLocationIds: [String!]
  ) {
    findUserEntity(
      pagination: $pagination
      order: $order
      status: $status
      role: $role
      query: $query
      sortAssignedTransaction: $sortAssignedTransaction
      mainLocationIds: $mainLocationIds
    ) {
      data {
        ${spreadFragment(GENERAL_FIELDS_FRAGMENT)}
        ${fullNameFields}
        email
        isAssignedTransaction(transaction: $sortAssignedTransaction)
      }
      meta {
        ${spreadFragment(META_FRAGMENT)}
      }
    }
  }
`;

export const GET_TRANSACTION_SIGNATORIES = gql`
  ${GENERAL_FIELDS_FRAGMENT}
  ${META_FRAGMENT}
  ${CONTACTS_FRAGMENT}
  query findSignatoryUserEntity(
    $pagination: PageOptionsDto
    $order: UserSortFields
    $query: String
    $sortAssignedSignatoryTransaction: String
    $sortDefaultSignatory: String
  ) {
    findSignatoryUserEntity(
      pagination: $pagination
      order: $order
      query: $query
      sortAssignedSignatoryTransaction: $sortAssignedSignatoryTransaction
      sortDefaultSignatory: $sortDefaultSignatory
    ) {
      data {
        ${spreadFragment(GENERAL_FIELDS_FRAGMENT)}
        id
        role
        status
        ${fullNameFields}
        email
        contacts {
          ${spreadFragment(CONTACTS_FRAGMENT)}
        }
        avatar {
          id
          thumbnailPipeFrom
        }
      }
      meta {
        ${spreadFragment(META_FRAGMENT)}
      }
    }
  }
`;

export const GET_NOTARY_FOR_ASSIGNMENT = gql`
  query findNotaryEntity(
    $appointmentCoordinate: JSON
    $matchState: String
    $dateTime: String
    $query: String
    $duration: Float
    $requiredScanDoc: Boolean
    $transactionId: String
  ) {
    findNotaryEntity(
      appointmentCoordinate: $appointmentCoordinate
      matchState: $matchState
      dateTime: $dateTime
      query: $query
      duration: $duration
      requiredScanDoc: $requiredScanDoc
      transactionId: $transactionId
    ) {
      data {
        isAvailable
        id
        firstName
        lastName
        avatar {
          id
          thumbnailPipeFrom
        }
        rating
      }
    }
  }
`;

export const GET_NOTARY_FOR_TRANSACTION_TYPES_PRICES = gql`
  ${META_FRAGMENT}
  query findServiceTransactionTypeUserEntity(
    $pagination: PageOptionsDto
    $transactionType: String!
    $query: String
    $status: StatusType
  ) {
    findServiceTransactionTypeUserEntity(
      pagination: $pagination
      transactionType: $transactionType
      query: $query
      status: $status
    ) {
      data {
        id
        role
        status
        ${fullNameFields}
        avatar {
          id
          thumbnailPipeFrom
        }
        specificPrices(transactionType: $transactionType) {
          ${priceFields}
        }
      }
      meta {
        ${spreadFragment(META_FRAGMENT)}
      }
    }
  }
`;

export const GET_USER_SERVICE_TYPE_AND_LOCATIONS = gql`
  ${TRANSACTION_TYPES_WITH_PERSONAL_PRICE_FRAGMENT}
  query findOneUserEntity($id: String, $companyId: String) {
    findOneUserEntity(id: $id) {
      id
      usersLocations {
        location {
          id
          name
          address
        }
      }
      company {
        serviceTypes {
          id
          name
          description
          transactionTypesByClientCompany(companyId: $companyId) {
            ${spreadFragment(TRANSACTION_TYPES_WITH_PERSONAL_PRICE_FRAGMENT)}
          }
        }
      }
    }
  }
`;

export const GET_USERS_FOR_ACCOUNTING = gql`
  ${GENERAL_FIELDS_FRAGMENT}
  ${META_FRAGMENT}
  query getUsers(
    $pagination: PageOptionsDto
    $role: RoleType
    $order: UserSortFields
    $query: String
    $hasBalance: Boolean
  ) {
    findInvoiceUserEntity(pagination: $pagination, order: $order, role: $role, query: $query, hasBalance: $hasBalance) {
      data {
        ${spreadFragment(GENERAL_FIELDS_FRAGMENT)}
        createdTransactions {
          appointment {
            id
          }
        }
        notaryTransactions {
          appointment {
            id
          }
        }
        invoices {
          total
          balance
          paid
        }
        company {
          name
        }
        total
        paid
        balance
        appointmentCount
      }
      meta {
        ${spreadFragment(META_FRAGMENT)}
      }
    }
  }
`;

export const GET_SINGLE_USER_FOR_ACCOUNTING = gql`
  ${GENERAL_FIELDS_FRAGMENT}
  ${ADDRESS_FRAGMENT}
  query getUser($email: String, $id: String) {
    findOneUserEntity(email: $email, id: $id) {
      ${spreadFragment(GENERAL_FIELDS_FRAGMENT)}
      ${spreadFragment(ADDRESS_FRAGMENT)}
      createdTransactions {
        appointment {
          id
        }
      }
      company {
        id
        name
      }
      notaryTransactions {
        appointment {
          id
        }
      }
      # total
      # balance
      # paid
      appointmentCount
    }
  }
`;

export const GET_USERS_IN_LOCATION_FORM = gql`
  query getUsersInLocationForm($pagination: PageOptionsDto, $companyRole: CompanyRoleType, $query: String) {
    findUserEntityWithRole(pagination: $pagination, companyRole: $companyRole, query: $query) {
      data {
        id
        ${fullNameFields}
        avatar {
          id
          thumbnailPipeFrom
          pipeFrom
        }
        company {
          locations {
            name
            id
            address
          }
        }
      }
    }
  }
`;

export const GET_NOTARY_USERS_BY_INVOICE = gql`
  ${GENERAL_FIELDS_FRAGMENT}
  ${META_FRAGMENT}
  query getUsers(
    $pagination: PageOptionsDto
    $role: RoleType
    $order: UserSortFields
    $query: String
    $hasBalance: Boolean
    $id: String
  ) {
    findInvoiceUserEntity(
      pagination: $pagination
      order: $order
      role: $role
      query: $query
      hasBalance: $hasBalance
      id: $id
    ) {
      data {
        ${spreadFragment(GENERAL_FIELDS_FRAGMENT)}
        total
        paid
        balance
        appointmentCount
        ${addressFields}
      }
      meta {
        ${spreadFragment(META_FRAGMENT)}
      }
    }
  }
`;

export const GET_USERS_HAVE_TRANSACTION_ACTIVITY = gql`
  ${META_FRAGMENT}
  query getUserWithTransaction($transactionId: String!, $pagination: PageOptionsDto, $query: String) {
    findActivityUserEntity(transactionId: $transactionId, pagination: $pagination, query: $query) {
      data {
        id
        ${fullNameFields}
        avatar {
          id
          thumbnailPipeFrom
        }
      }
      meta {
        ${spreadFragment(META_FRAGMENT)}
      }
    }
  }
`;
