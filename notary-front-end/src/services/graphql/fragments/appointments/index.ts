import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import APPOINTMENT_ASSIGNMENTS_FRAGMENT from '../appointmentAssignments/appointmentAssignments';
import { baseFields, commonFileFields } from '../commonFields';
import CONTACTS_FRAGMENT from '../contacts';
import DOCUMENTS_FRAGMENT from '../documents';
import { PRICE_FRAGMENT } from '../price';
import TRANSACTION_TYPES_FRAGMENT from '../services/transactionTypes';
import ASSIGNED_SIGNATORIES_FRAGMENT from '../user/signatory';
import USER_FOR_RATING_FRAGMENT from '../user/userForRating';

const APPOINTMENTS_FRAGMENT = gql`
  ${CONTACTS_FRAGMENT}
  ${USER_FOR_RATING_FRAGMENT}
  ${DOCUMENTS_FRAGMENT}
  ${APPOINTMENT_ASSIGNMENTS_FRAGMENT}
  ${TRANSACTION_TYPES_FRAGMENT}
  ${PRICE_FRAGMENT}
  ${ASSIGNED_SIGNATORIES_FRAGMENT}
  fragment AppointmentsFragment on Appointment {
    ${baseFields}
    status
    documentStatus
    type
    assignedSignatories {
      ${spreadFragment(ASSIGNED_SIGNATORIES_FRAGMENT)}
    }
    date
    address
    duration
    description
  
    ratings{
      raterUser{
        ${spreadFragment(USER_FOR_RATING_FRAGMENT)}
      }
      ratedUser{
        ${spreadFragment(USER_FOR_RATING_FRAGMENT)}
      }
      review
      rating
    }
    notary {
      ${spreadFragment(USER_FOR_RATING_FRAGMENT)}
      documents{
        ${spreadFragment(DOCUMENTS_FRAGMENT)}
      }
      rating 
      id
    }
    assignments {
    ${spreadFragment(APPOINTMENT_ASSIGNMENTS_FRAGMENT)}
    }
    files {
      ${commonFileFields}
    }
    scannedFiles {
      createdAt
      id
      name
      size
      type
    }
    uploadedFiles {
      createdAt
      id
      name
      size
      type
    }
    labelFiles {
      createdAt
      id
      name
      size
      type
    }
    autoGenShippingLabel
    transaction {
      requiredScanDoc
      id
    }
    shippingOptions
    autoAssignStatus
    signatoryTransactionType {
      ${spreadFragment(TRANSACTION_TYPES_FRAGMENT)}
       serviceType {
         id
         name
       }
    }
    price{
      ${spreadFragment(PRICE_FRAGMENT)}
    }
    mainPrice{
      ${spreadFragment(PRICE_FRAGMENT)}
    }
  }
`;
export default APPOINTMENTS_FRAGMENT;
