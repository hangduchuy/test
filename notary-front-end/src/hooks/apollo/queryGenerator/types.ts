import type { QueryHookOptions } from '@apollo/client';
import type { IReactiveQuerySelectProps } from 'hooks/useInfiniteDataQuery';
import type { IUseTableConfig } from 'hooks/useReactiveQueryTable';

export type IUseReactiveQueryTableWrapperProps<DataType, RawData> = Omit<
  IUseTableConfig<DataType, RawData>,
  'graphQLQuery'
>;

export type IInfiniteDataQueryWrapperProps = Omit<IReactiveQuerySelectProps, 'graphQLQuery'>;

export interface IUseQueryWrapperGeneratorConfigs {
  defaultQueryProps?: QueryHookOptions;
}
export interface IUseTableWrapperGeneratorConfigs {
  defaultQueryProps?: QueryHookOptions;
}
export interface IUseInfiniteWrapperGeneratorConfigs {
  defaultQueryProps?: QueryHookOptions;
}
export interface IUseManyWrapperGeneratorConfigs {
  defaultQueryProps?: QueryHookOptions;
}
