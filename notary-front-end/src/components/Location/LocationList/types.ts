import type { GeneralFunction, IPagination } from 'types/common';
import type { ILocationTableMapper } from 'types/location';
import type { ITableProps } from 'types/table';

export interface ILocationListProps extends ITableProps<ILocationTableMapper> {
  onRowClick?: GeneralFunction;
  meta?: IPagination;
  refetch: GeneralFunction;
  updateMainLocation?: GeneralFunction;
  updateUserLoading?: boolean;
}
