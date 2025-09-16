import type { QueryHookOptions, QueryResult } from '@apollo/client';
import { useQuery } from '@apollo/client';
import type { DocumentNode } from 'graphql';
import { useMemo } from 'react';
import type { IQueryWithPagination } from 'types/common';
import { getGraphQLQueryName } from 'utils';

import type { WithKey } from './useInfiniteDataQuery';

export function useSingleDataQuery<T = unknown>(
  graphQLQuery: DocumentNode,
  queryProps?: QueryHookOptions,
): QueryResult & { content: Partial<T> | undefined } {
  const queryName = getGraphQLQueryName(graphQLQuery) || '';
  const queryResultProps = useQuery<WithKey<typeof queryName, T>>(graphQLQuery, {
    // fetchPolicy: 'cache-and-network',
    // nextFetchPolicy: 'cache-first',
    ...queryProps,
    notifyOnNetworkStatusChange: false,
  });
  const content: Partial<T> | undefined = useMemo(() => queryResultProps.data?.[queryName], [
    queryResultProps.data?.[queryName],
  ]);

  return { ...queryResultProps, content };
}

export function useManyDataQuery<T = any>(graphQLQuery: DocumentNode, queryProps?: QueryHookOptions) {
  const queryName = getGraphQLQueryName(graphQLQuery) || '';
  const queryResultProps = useQuery<WithKey<typeof queryName, IQueryWithPagination<T[]>>>(graphQLQuery, {
    fetchPolicy: 'cache-and-network',
    // nextFetchPolicy: 'cache-first',
    ...queryProps,
    notifyOnNetworkStatusChange: true,
    variables: {
      ...queryProps?.variables,
      pagination: {
        page: 1,
        ...(queryProps?.variables?.pagination || {}),
      },
    },
  });

  return {
    ...queryResultProps,
    content: queryResultProps.data?.[queryName]?.data || [],
    meta: queryResultProps.data?.[queryName]?.meta,
  };
}
