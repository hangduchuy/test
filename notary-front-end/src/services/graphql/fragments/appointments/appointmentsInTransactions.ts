import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import AVATAR_FRAGMENT from '../avatar';
import { baseFields, fullNameFields } from '../commonFields';

const APPOINTMENTS_IN_TRANSACTIONS_FRAGMENT = gql`
  ${AVATAR_FRAGMENT}
  fragment AppointmentsFragment on Appointment {
         ${baseFields}
          address
          duration
          date
          status
          type
          assignedSignatories {
            id
             ${fullNameFields}
          }
          assignments {
            id
            status
          }   

          notary {
             id
                ${fullNameFields}
             avatar {
                ${spreadFragment(AVATAR_FRAGMENT)}
             }
          }
        
  }
`;
export default APPOINTMENTS_IN_TRANSACTIONS_FRAGMENT;
