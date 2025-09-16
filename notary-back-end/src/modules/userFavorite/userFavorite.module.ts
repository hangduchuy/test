import { UserModule } from '@modules/user/user.module';
import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import UserFavoriteEntity from './userFavorite.entity';
import UserFavoriteResolver from './userFavorite.resolver';
import UserFavoriteService from './userFavorite.service';

@Module({
  imports: [TypeOrmModule.forFeature([UserFavoriteEntity]), forwardRef(() => UserModule)],
  exports: [UserFavoriteService],
  providers: [UserFavoriteService, UserFavoriteResolver],
})
export class UserFavoriteModule {}
