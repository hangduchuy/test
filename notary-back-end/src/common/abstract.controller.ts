import { Body, Delete, Get, InternalServerErrorException, Param, Post, Put, Query } from '@nestjs/common';
import { DeepPartial, DeleteResult, FindConditions } from 'typeorm';

import { AbstractEntity } from './abstract.entity';
import { AbstractService } from './abstract.service';

export default abstract class AbstractController<T extends AbstractEntity> {
  protected readonly _service: AbstractService<T>;

  protected constructor(service: AbstractService<T>) {
    this._service = service;
  }

  @Get()
  public async find(@Query() filter: string): Promise<T[]> {
    const findFilter = filter ? JSON.parse(filter) : {};

    try {
      return await this._service.find(findFilter);
    } catch (e) {
      throw new InternalServerErrorException(e);
    }
  }

  @Get(':id')
  public async findById(@Param('id') id: string) {
    try {
      return await this._service.findById(id);
    } catch (e) {
      throw new InternalServerErrorException(e);
    }
  }

  @Post()
  public async create(@Body() doc: DeepPartial<T>): Promise<T> {
    try {
      return await this._service.create(doc);
    } catch (e) {
      throw new InternalServerErrorException(e);
    }
  }

  @Put(':id')
  public async update(@Param('id') id: string, @Body() doc: DeepPartial<T>) {
    try {
      return await this._service.update({ id } as unknown as FindConditions<T>, doc);
    } catch (e) {
      throw new InternalServerErrorException(e);
    }
  }

  @Delete(':id')
  public async delete(@Param('id') id: string): Promise<DeleteResult> {
    try {
      return await this._service.delete(id);
    } catch (e) {
      throw new InternalServerErrorException(e);
    }
  }
}
