import { gql } from '@apollo/client';

export const RATE_PARTNER_AFTER_JOB = gql`
  mutation ratePartnerAfterJob($doc: UserRatingInput!) {
    ratePartnerAfterJob(doc: $doc) {
      id
    }
  }
`;
