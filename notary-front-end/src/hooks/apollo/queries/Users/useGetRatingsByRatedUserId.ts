import { LIMIT_PER_PAGE } from 'constants/pagination';
import { UseQueryWrapperGenerator } from 'hooks/apollo/queryGenerator';
import { GET_RATINGS_BY_RATED_USER_ID } from 'services/graphql/queries/userRating.query';
import type { IPagination } from 'types/common';
import type { IUserRating } from 'types/userRating';

const QUERY = GET_RATINGS_BY_RATED_USER_ID;

type ReturnedDataType = {
  getUserRatingByRatedUserId: { data: IUserRating[]; average: number; meta: IPagination };
};
export const useQueryGetRatingsByRatedUserId = UseQueryWrapperGenerator<ReturnedDataType>(QUERY, {
  defaultQueryProps: {
    fetchPolicy: 'cache-and-network',
    nextFetchPolicy: 'cache-first',
    variables: {
      pagination: {
        take: LIMIT_PER_PAGE,
      },
    },
  },
});
