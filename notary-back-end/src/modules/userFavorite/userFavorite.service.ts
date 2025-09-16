import { AbstractService } from '@common/abstract.service';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import UserFavoriteEntity from './userFavorite.entity';

@Injectable()
export default class UserFavoriteService extends AbstractService<UserFavoriteEntity> {
  constructor(
    @InjectRepository(UserFavoriteEntity)
    public userFavoriteRepository: Repository<UserFavoriteEntity>,
  ) {
    super(userFavoriteRepository);
  }
}
