import { AbstractEntity } from '@common/abstract.entity';
import { PageMetaDto } from '@common/dto/PageMetaDto';
import { PageOptionsDto } from '@common/dto/PageOptionsDto';
import { Type } from '@nestjs/common';
import { Field, Float, Int, ObjectType } from '@nestjs/graphql';

export interface IFindAndAverageType<E> {
  data: E[];
  average: number;
  count: number;
}
export function getFindAndAverageOfRatingType<E extends AbstractEntity>(
  entity: new () => E,
): Type<IFindAndAverageType<E>> {
  @ObjectType('UserRatingWithAverage')
  class FindAndAverage {
    @Field(() => [entity])
    data: E[];

    @Field(() => Float)
    average: number;

    @Field(() => Int)
    count: number;

    @Field(() => PageMetaDto)
    meta: PageMetaDto;

    constructor(data: E[], average: number, count: number, pageOptionsDto: PageOptionsDto) {
      this.data = data || [];
      this.average = average || 0;
      this.meta = new PageMetaDto({
        pageOptions: pageOptionsDto,
        itemCount: count,
      });
    }
  }

  return FindAndAverage as Type<IFindAndAverageType<E>>;
}
