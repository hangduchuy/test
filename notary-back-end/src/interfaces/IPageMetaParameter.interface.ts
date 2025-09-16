import type { PageOptionsDto } from '@common/dto/PageOptionsDto';

export interface IPageMetaDtoParameters {
  pageOptions: Pick<PageOptionsDto, 'take' | 'page'>;
  itemCount: number;
}
