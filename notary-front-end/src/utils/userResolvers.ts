import type { DocumentNode, PureQueryOptions } from '@apollo/client';
import { useMutation } from '@apollo/client';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import { UPDATE_USER } from 'services/graphql/mutations/users';

export const useUpdateUser = (refetchQueries?: DocumentNode[], refetchVariables?: Record<string, any>[]): any => {
  const { id } = useCurrentLoggedInUser();
  const refetchQueriesObject =
    refetchQueries && refetchQueries.length > 0
      ? refetchQueries.reduce((acc, query, index: number) => {
          const prop: PureQueryOptions = { query, variables: refetchVariables?.[index] || undefined };
          acc.push(prop);
          return acc;
        }, [] as PureQueryOptions[])
      : undefined;

  const [updateUser, { loading }] = useMutation(UPDATE_USER, {
    refetchQueries: refetchQueriesObject,
  });

  const updateUserFunction = async (value: any, filters = {}) =>
    updateUser({
      variables: {
        filter: {
          id,
          ...filters,
        },
        updatedDoc: {
          ...value,
        },
      },
    });

  return {
    update: { mutation: updateUserFunction, loading },
  };
};
