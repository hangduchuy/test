import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import WORKDAYS_FRAGMENT from '../availabilities/workdays';
import AVATAR_FRAGMENT from '../avatar';
import { addressFields, fullNameFields } from '../commonFields';
import COMPANY_FRAGMENT from '../company';
import CONTACTS_FRAGMENT from '../contacts';
import DOCUMENTS_FRAGMENT from '../documents';
import OTHER_EMAILS_FRAGMENT from '../otherEmails';
import SERVICE_TYPES_FRAGMENT from '../services';
// import TRANSACTIONS_FRAGMENT from './transactions';

const USER_FRAGMENT = gql`
  ${AVATAR_FRAGMENT}
  ${WORKDAYS_FRAGMENT}
  ${OTHER_EMAILS_FRAGMENT}
  ${CONTACTS_FRAGMENT}
  ${DOCUMENTS_FRAGMENT}
  ${COMPANY_FRAGMENT}
  ${SERVICE_TYPES_FRAGMENT}
  fragment UserFragment on User {
    id
    status
    # createdAt
    # updatedAt
    # deletedAt
    email
    role
    ${fullNameFields}
    avatar {
      ${spreadFragment(AVATAR_FRAGMENT)}
    }
    availability {
      ${spreadFragment(WORKDAYS_FRAGMENT)}
    }
    availabilityTimezone
    maximumDistance
    otherEmails {
      ${spreadFragment(OTHER_EMAILS_FRAGMENT)}
    }
    contacts {
      ${spreadFragment(CONTACTS_FRAGMENT)}
    }
    documents {
      ${spreadFragment(DOCUMENTS_FRAGMENT)}
    }
    notaryServiceTypes {
      ${spreadFragment(SERVICE_TYPES_FRAGMENT)}
    }
    ${addressFields}
    paymentDetail
    paymentAddress
    # reviews
    isVerified
    userAddress
    docShippingAddress
    companyRole
    emailDisable
    ableScanDoc

    # assignedTransactions {
    #   \${spreadFragment(TRANSACTIONS_FRAGMENT)}
    # }

    # notaryTransactions
    # createdTransactions
    company {
      ${spreadFragment(COMPANY_FRAGMENT)}
    }
    # specificPrices
    inviteUrl
    usersLocations {
      id
      manageUsersPermission
      clientPermission
      location {
        number
        id
        name
        address
      }
    }
    isAssignedTransaction
    mainLocation {
      id
      name
      address
    }
  }
`;

export default USER_FRAGMENT;
