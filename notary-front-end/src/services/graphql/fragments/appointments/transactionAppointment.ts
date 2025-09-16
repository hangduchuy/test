import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import AVATAR_FRAGMENT from '../avatar';
import { baseFields, commonFileFields, fullNameFields } from '../commonFields';
import CONTACTS_FRAGMENT from '../contacts';
import { PRICE_FRAGMENT } from '../price';

const TRANSACTION_APPOINTMENT_FRAGMENT = gql`
  ${CONTACTS_FRAGMENT}
  ${PRICE_FRAGMENT}
  ${AVATAR_FRAGMENT}
  fragment AppointmentsFragment on Appointment {
    ${baseFields}
    address
    duration
    date
    status
    type
    documentStatus
    assignedSignatories {
        id
        ${fullNameFields}
    }
    notary {
        id
        ${fullNameFields}
        avatar {
            ${spreadFragment(AVATAR_FRAGMENT)}
        }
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
    shippingOptions
    mainPrice{
      ${spreadFragment(PRICE_FRAGMENT)}
    }
  }
`;
export default TRANSACTION_APPOINTMENT_FRAGMENT;
