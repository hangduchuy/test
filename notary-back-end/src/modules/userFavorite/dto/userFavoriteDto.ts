import { AbstractDto } from '@common/dto/AbstractDto';

import type UserFavoriteEntity from '../userFavorite.entity';

export default class UserFavoriteDto extends AbstractDto {
  user: string;

  favoredUser: string;

  constructor(userFavorite: UserFavoriteEntity) {
    super(userFavorite);
    this.user = userFavorite.user;
    this.favoredUser = userFavorite.favoredUser;
  }
}
