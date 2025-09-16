/* tslint:disable:naming-convention */
import { AbstractEntity } from '@common/abstract.entity';
import { AbstractDto } from '@common/dto/AbstractDto';
import { PageMetaDto } from '@common/dto/PageMetaDto';
import { IFindAndCountType, IPaginatedType } from '@interfaces/IPage.interface';
import { IPageMetaDtoParameters } from '@interfaces/IPageMetaParameter.interface';
import { Type } from '@nestjs/common';
import { Field, Int, ObjectType } from '@nestjs/graphql';
import { UpdateResult } from 'typeorm';

export function FindAndCountResponse<E extends AbstractEntity>(classRef: Type<E>): Type<IFindAndCountType<E>> {
  @ObjectType(`${classRef.name}WithCount`)
  abstract class FindAndCount {
    @Field(() => [classRef])
    data: E[];

    @Field(() => Int)
    count: number;
  }

  return FindAndCount as Type<IFindAndCountType<E>>;
}

export function Paginated<E extends AbstractEntity>(classRef: Type<E>): IPaginatedType<E> {
  @ObjectType(`${classRef.name}PageDto`)
  abstract class AbstractPageDto {
    @Field(() => [classRef])
    data: AbstractDto[];

    @Field(() => PageMetaDto)
    meta: PageMetaDto;

    constructor(data: E[], meta: PageMetaDto | IPageMetaDtoParameters) {
      this.data = data;
      this.meta = meta instanceof PageMetaDto ? meta : new PageMetaDto(meta);
    }
  }

  return AbstractPageDto as IPaginatedType<E>;
}

export function ManageResponse(): Type<UpdateResult> {
  @ObjectType()
  class ManageResult {
    @Field(() => Int, { nullable: true })
    affected?: number;

    @Field({ nullable: true })
    message?: string;
  }

  return ManageResult as Type<UpdateResult>;
}
