import type { AbstractEntity } from '@common/abstract.entity';
import type { OrderConstant } from '@common/constants';

export type PartialSortFields<E = AbstractEntity> = {
  [P in keyof E]?: OrderConstant;
};
