import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import { baseFields, fullNameFields } from '../commonFields';
import NEGOTIATION_FRAGMENT from '../negotiation';
import { PRICE_FRAGMENT } from '../price';

const APPOINTMENT_ASSIGNMENTS_FRAGMENT = gql`
  ${NEGOTIATION_FRAGMENT}
  ${PRICE_FRAGMENT}
  fragment AppointmentAssignmentsFragment on Assignment {
    ${baseFields}
    status
    notary {
      id
      ${fullNameFields}
    }
    price{
      ${spreadFragment(PRICE_FRAGMENT)}
    }
    latestNegotiation{
      ${spreadFragment(NEGOTIATION_FRAGMENT)}
    }
  }
`;
export default APPOINTMENT_ASSIGNMENTS_FRAGMENT;
