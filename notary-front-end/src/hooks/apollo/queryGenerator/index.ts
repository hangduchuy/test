/* eslint-disable @typescript-eslint/explicit-module-boundary-types */
import type { DocumentNode, QueryHookOptions } from '@apollo/client';
import { useLazyQuery, useQuery } from '@apollo/client';
import { useManyDataQuery, useSingleDataQuery } from 'hooks/useFastGqlQuery';
import useInfiniteDataQuery from 'hooks/useInfiniteDataQuery';
import useReactiveQueryTable from 'hooks/useReactiveQueryTable';
import merge from 'lodash/merge';

import type {
  IInfiniteDataQueryWrapperProps,
  IUseInfiniteWrapperGeneratorConfigs,
  IUseManyWrapperGeneratorConfigs,
  IUseQueryWrapperGeneratorConfigs,
  IUseReactiveQueryTableWrapperProps,
  IUseTableWrapperGeneratorConfigs,
} from './types';

export function UseQueryWrapperGenerator<T = any>(
  graphQLQuery: DocumentNode,
  configs?: IUseQueryWrapperGeneratorConfigs,
) {
  return function useQueryWrapper(queryProps?: QueryHookOptions, useDefaultQueryProps = true) {
    const finalQueryProps = useDefaultQueryProps ? merge({}, configs?.defaultQueryProps, queryProps) : queryProps;
    return useQuery<T>(graphQLQuery, finalQueryProps);
  };
}

export function UseLazyQueryWrapperGenerator<T = any>(
  graphQLQuery: DocumentNode,
  configs?: IUseQueryWrapperGeneratorConfigs,
) {
  return function useLazyQueryWrapper(queryProps?: QueryHookOptions, useDefaultQueryProps = true) {
    const finalQueryProps = useDefaultQueryProps ? merge({}, configs?.defaultQueryProps, queryProps) : queryProps;
    return useLazyQuery<T>(graphQLQuery, finalQueryProps);
  };
}

export function UseTableWrapperGenerator(graphQLQuery: DocumentNode, configs?: IUseTableWrapperGeneratorConfigs) {
  return function useTableWrapper<RawData = unknown, DataType = unknown>(
    props?: IUseReactiveQueryTableWrapperProps<DataType, RawData>,
    useDefaultQueryProps = true,
  ) {
    const { queryProps, ...otherArgs } = props || {};
    const finalQueryProps = useDefaultQueryProps ? merge({}, configs?.defaultQueryProps, queryProps) : queryProps;

    return useReactiveQueryTable<RawData, DataType>({
      graphQLQuery,
      queryProps: finalQueryProps,
      ...otherArgs,
    });
  };
}

export function UseInfiniteWrapperGenerator(graphQLQuery: DocumentNode, configs?: IUseInfiniteWrapperGeneratorConfigs) {
  return function useInfiniteWrapper<T = any>(props?: IInfiniteDataQueryWrapperProps, useDefaultQueryProps = true) {
    const { queryProps, ...otherArgs } = props || {};
    const finalQueryProps = useDefaultQueryProps ? merge({}, configs?.defaultQueryProps, queryProps) : queryProps;

    return useInfiniteDataQuery<T>({
      graphQLQuery,
      queryProps: finalQueryProps,
      ...otherArgs,
    });
  };
}

export function UseSingleWrapperGenerator(graphQLQuery: DocumentNode, configs?: IUseManyWrapperGeneratorConfigs) {
  return function useSingleWrapper<T = unknown>(queryProps: QueryHookOptions, useDefaultQueryProps = true) {
    const finalQueryProps = useDefaultQueryProps ? merge({}, configs?.defaultQueryProps, queryProps) : queryProps;

    return useSingleDataQuery<T>(graphQLQuery, finalQueryProps);
  };
}

export function UseManyWrapperGenerator(graphQLQuery: DocumentNode, configs?: IUseManyWrapperGeneratorConfigs) {
  return function useManyWrapper<T = any>(queryProps?: QueryHookOptions, useDefaultQueryProps = true) {
    const finalQueryProps = useDefaultQueryProps ? merge({}, configs?.defaultQueryProps, queryProps) : queryProps;

    return useManyDataQuery<T>(graphQLQuery, finalQueryProps);
  };
}
