import { gql } from '@apollo/client';

const PAYMENT_FRAGMENT = gql`
  fragment PaymentFragment on User {
    paymentDetail
    paymentAddress
  }
`;

export default PAYMENT_FRAGMENT;
