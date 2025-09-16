import type { DocumentNode, PureQueryOptions } from '@apollo/client';
import { useMutation } from '@apollo/client';
import {
  CREATE_OR_UPDATE_REVIEW,
  CREATE_USER_REVIEW,
  DELETE_USER_REVIEW,
  UPDATE_USER_REVIEW,
} from 'services/graphql/mutations/userReviews';

import type { IResolverReturnProps } from './types';

export const useUserReviewResolvers = (
  refetchQueries?: DocumentNode[],
  refetchVariables?: Record<string, any>[],
): IResolverReturnProps => {
  const refetchQueriesObject =
    refetchQueries && refetchQueries.length > 0
      ? refetchQueries.reduce((acc, query, index: number) => {
          const prop: PureQueryOptions = { query, variables: refetchVariables?.[index] || undefined };
          acc.push(prop);
          return acc;
        }, [] as PureQueryOptions[])
      : undefined;

  const [updateUserReview, { loading: updateLoading }] = useMutation(UPDATE_USER_REVIEW, {
    refetchQueries: refetchQueriesObject,
  });
  const [createUserReview, { loading: createLoading }] = useMutation(CREATE_USER_REVIEW, {
    refetchQueries: refetchQueriesObject,
  });
  const [deleteUserReview, { loading: deleteLoading }] = useMutation(DELETE_USER_REVIEW, {
    refetchQueries: refetchQueriesObject,
  });
  const [createOrUpdateReview, { loading: createOrUpdateLoading }] = useMutation(CREATE_OR_UPDATE_REVIEW, {
    refetchQueries: refetchQueriesObject,
  });
  const updateUserReviewFunction: (...args: any) => Promise<any> = async (value: any, filters = {}) =>
    updateUserReview({
      variables: {
        filter: {
          ...filters,
        },
        updatedDoc: {
          ...value,
        },
      },
    });

  const createUserReviewFunction: (...args: any) => Promise<any> = async (value: any) =>
    createUserReview({
      variables: {
        doc: {
          ...value,
        },
      },
    });

  const deleteUserReviewFunction: (...args: any) => Promise<any> = async (id: string) =>
    deleteUserReview({
      variables: {
        id,
      },
    });

  const createOrUpdateReviewFunction: (...args: any) => Promise<any> = async (doc: any) =>
    createOrUpdateReview({
      variables: {
        doc,
      },
    });

  return {
    update: { mutation: updateUserReviewFunction, loading: updateLoading },
    create: { mutation: createUserReviewFunction, loading: createLoading },
    delete: { mutation: deleteUserReviewFunction, loading: deleteLoading },
    createOrUpdate: { mutation: createOrUpdateReviewFunction, loading: createOrUpdateLoading },
  };
};
