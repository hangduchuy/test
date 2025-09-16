/* eslint-disable @typescript-eslint/no-misused-new */
import type { PageMetaDto } from '@common/dto/PageMetaDto';

import type { IPageMetaDtoParameters } from './IPageMetaParameter.interface';

export interface IPaginatedType<E> {
  data: E[];
  meta: PageMetaDto;

  new (data: E[], meta: PageMetaDto | IPageMetaDtoParameters): IPaginatedType<E>;
}

export interface IFindAndCountType<E> {
  data: E[];
  count: number;
}
