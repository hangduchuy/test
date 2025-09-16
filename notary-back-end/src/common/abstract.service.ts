/* tslint:disable:naming-convention */
import { BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { validate } from 'class-validator';
import type {
  DeepPartial,
  DeleteResult,
  FindConditions,
  FindManyOptions,
  FindOneOptions,
  InsertResult,
  Repository,
  SelectQueryBuilder,
  UpdateResult,
} from 'typeorm';
import { In } from 'typeorm';
import type { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity';
import { camelCase } from 'typeorm/util/StringUtils';

import type { PageOptionsDto } from './dto/PageOptionsDto';

export abstract class AbstractService<E extends object> {
  public tableName: string;

  public entityAlias: string;

  constructor(protected repository: Repository<E>) {
    if (!repository) {
      throw Error('Repository must be passed in service constructor');
    }

    this.entityAlias = camelCase(repository.metadata.tableName);
    this.tableName = repository.metadata.tableName;
  }

  public createQueryBuilder(alias?: string): SelectQueryBuilder<E> {
    return this.repository.createQueryBuilder(alias || this.entityAlias);
  }

  public async find(filter: FindConditions<E>): Promise<E[]>;
  public async find(filter: FindManyOptions<E>): Promise<E[]>;
  public async find(filter: unknown): Promise<E[]> {
    return this.repository.find(filter as FindManyOptions<E> | FindConditions<E>);
  }

  public async findWithPagination(
    filter: FindManyOptions<E>,
    pageOptionsDto: PageOptionsDto,
    _query = '',
  ): Promise<[E[], number]> {
    const { order, ...restFilter } = filter;
    return this.repository.findAndCount({
      order,
      where: restFilter,
      take: pageOptionsDto.take,
      skip: pageOptionsDto.skip,
    });
  }

  public findOne(filter: FindConditions<E>, options?: FindOneOptions<E>): Promise<E> {
    return this.repository.findOne(JSON.parse(JSON.stringify(filter)), options) as any;
  }

  public findById(id: string, options?: FindOneOptions<E>): Promise<E> {
    return this.repository.findOne(id, options) as any;
  }

  public findAndCount(filter: FindManyOptions<E>, _query = ''): Promise<[E[], number]> {
    return this.repository.findAndCount(filter)!;
  }

  /**
   * Insert by entity
   *
   * @param {DeepPartial<E>} doc entity to insert
   * @returns {Promise<E>} saved entity
   */
  public async create(doc: DeepPartial<E>): Promise<E> {
    const saveEntity = this.repository.create(doc);

    const errors = await validate(saveEntity);
    if (errors.length) {
      throw new BadRequestException(JSON.stringify(errors[0].constraints));
    }

    return this.repository.save(saveEntity)!;
  }

  public async createMany(docs: DeepPartial<E>[]): Promise<E[]> {
    const saveEntities = this.repository.create(docs);

    const errorsByEntity = await Promise.all(saveEntities.map((e) => validate(e)));

    if (errorsByEntity.length) {
      errorsByEntity.forEach((err) => {
        if (err.length) {
          throw new BadRequestException(JSON.stringify(err[0].constraints));
        }
      });
    }

    return this.repository.save(saveEntities);
  }

  public insert(doc: QueryDeepPartialEntity<E> | QueryDeepPartialEntity<E>[]): Promise<InsertResult> {
    return this.repository.insert(doc);
  }

  /**
   * Update by object and filter
   *
   * @param filter filter to find record
   * @param updatedDoc value to update
   *
   * @returns update result
   */
  public async update(filter: FindConditions<E>, updatedDoc: DeepPartial<E>): Promise<E> {
    const doc = await this.findOne(filter);

    Object.keys(updatedDoc).forEach((key) => {
      (doc as any)[key] = updatedDoc[key as keyof DeepPartial<E>];
    });

    const errors = await validate(doc);
    if (errors.length) {
      throw new BadRequestException(JSON.stringify(errors[0].constraints));
    }

    return this.repository.save(doc);
  }

  public async updateMany(filterList: FindConditions<E>[], updatedDoc: DeepPartial<E>[]): Promise<E[]> {
    const oldDocs = await this.repository.find({ where: filterList });

    if (oldDocs.length) {
      const newDocs = await Promise.all(
        oldDocs.map(async (doc, index) => {
          const keyList = Object.keys(filterList[index]).filter((key) => (doc as any)[key] !== undefined);
          const updatedDocIndex = filterList.findIndex((filter) =>
            keyList.every((key) => (doc as any)[key] && (doc as any)[key] === (filter as any)[key]),
          );
          Object.keys(updatedDoc[updatedDocIndex]).forEach((key) => {
            (doc as any)[key] = updatedDoc[updatedDocIndex][key as keyof DeepPartial<E>];
          });

          const errors = await validate(doc);
          if (errors.length) {
            throw new BadRequestException(JSON.stringify(errors[0].constraints));
          }

          return doc;
        }),
      );

      return this.repository.save(newDocs);
    }

    throw new InternalServerErrorException('records not found');
  }

  public async delete(filters: FindConditions<E> | string[] | string): Promise<DeleteResult> {
    // TODO: wait typeorm update new version & replace these cases
    // ref this PR: https://github.com/typeorm/typeorm/pull/8403/commits/e1ff1c4467f0faa0449e07c4efa217385fef5b31
    const entities = await this.find(
      typeof filters === 'string'
        ? ({ id: filters } as unknown as FindConditions<E>)
        : Array.isArray(filters)
          ? ({ id: In(filters) } as unknown as FindConditions<E>)
          : filters,
    );
    const result = await this.repository.softRemove(entities as unknown as DeepPartial<E>[], {
      data: { action: 'soft-delete' },
    });
    return { raw: result, affected: result.length };
  }

  public async restore(filters: FindConditions<E> | string[] | string): Promise<UpdateResult> {
    // TODO: wait typeorm update new version & replace these cases
    // ref this PR: https://github.com/typeorm/typeorm/pull/8403/commits/e1ff1c4467f0faa0449e07c4efa217385fef5b31
    await this.repository.restore(filters);
    const entities = await this.find(
      typeof filters === 'string'
        ? ({ id: filters } as unknown as FindConditions<E>)
        : Array.isArray(filters)
          ? ({ id: In(filters) } as unknown as FindConditions<E>)
          : filters,
    );
    const result = await this.repository.recover(entities, { data: { action: 'soft-recover' } });
    return { raw: result, affected: result.length, generatedMaps: [] };
  }

  merge(mergeIntoEntity: E, ...entityLikes: DeepPartial<E>[]): E {
    return this.repository.merge(mergeIntoEntity, ...entityLikes);
  }

  /**
   * Creates a new entity instance.
   */
  new(): E;
  new(entity: DeepPartial<E>): E;
  new(entities: DeepPartial<E>[]): E[];
  new(entity?: any): E | E[] {
    return this.repository.create(entity);
  }

  /**
   * Saves a given entity in the database.
   * If entity does not exist in the database then inserts, otherwise updates.
   */
  save(entity: DeepPartial<E>): Promise<E>;
  save(entities: DeepPartial<E>[]): Promise<E[]>;
  save(entity: any): Promise<E | E[]> {
    return this.repository.save(entity);
  }

  updateRaw(options: FindConditions<E>, partialEntity: QueryDeepPartialEntity<E>): Promise<UpdateResult> {
    return this.repository.update(options, partialEntity);
  }
}
