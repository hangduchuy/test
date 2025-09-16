import { gql } from '@apollo/client';

export const GET_SUMMARY_PRICE = gql`
  query getSummaryPrice {
    getSummaryPrice {
      totalClientFee
      totalClientPaid
      totalNotaryGet
      totalNotaryPaid
      totalClientBalance
      totalNotaryBalance
    }
  }
`;
