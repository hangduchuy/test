import AbstractResolverFactory from '@common/abstract.resolver';
import { OrderConstant } from '@common/constants';
import { UserFavoriteException } from '@common/constants/error.constant';
import { getCurrentUser } from '@common/utils/request-context';
import { UserEntity } from '@modules/user/user.entity';
import { UserService } from '@modules/user/user.service';
import { BadRequestException } from '@nestjs/common';
import { Args, Mutation, Parent, Query, ResolveField, Resolver } from '@nestjs/graphql';
import { DeepPartial } from 'typeorm';

import UserFavoriteArgs from './dto/userFavoriteArgs';
import UserFavoriteInput from './dto/userFavoriteInput';
import UserFavoriteEntity from './userFavorite.entity';
import UserFavoriteService from './userFavorite.service';

const abstractResolver = AbstractResolverFactory(UserFavoriteEntity, UserFavoriteArgs, UserFavoriteInput);

@Resolver(() => UserFavoriteEntity)
export default class UserFavoriteResolver extends abstractResolver {
  constructor(
    private readonly _userFavoriteService: UserFavoriteService,
    private readonly _userService: UserService,
  ) {
    super(_userFavoriteService);
  }

  @ResolveField(() => UserEntity)
  async user(@Parent() userFavorite: UserFavoriteEntity) {
    return this._userService.findById(userFavorite.user);
  }

  @ResolveField(() => UserEntity)
  async favoredUser(@Parent() userFavorite: UserFavoriteEntity) {
    return this._userService.findById(userFavorite.favoredUser);
  }

  @Query(() => [UserFavoriteEntity], { name: 'findFavoriteUsers' })
  async findFavoriteUsers() {
    const user = getCurrentUser();
    const favoritesUsers = await this._userFavoriteService.find({
      where: {
        user: user?.id,
      },
      order: {
        createdAt: OrderConstant.DESC,
      },
    });
    return favoritesUsers || [];
  }

  @Mutation(() => UserFavoriteEntity, { name: 'favorsPartner' })
  async favorsPartner(@Args('doc', { type: () => UserFavoriteInput }) doc: DeepPartial<UserFavoriteEntity>) {
    const user = getCurrentUser();
    try {
      if (user?.id === doc.favoredUser) {
        throw new BadRequestException(UserFavoriteException.CAN_NOT_FAVORITE_YOUR_SELF);
      }
      const existUserFavorite = await this._userFavoriteService.find({
        user: user?.id,
        favoredUser: doc.favoredUser,
      });
      if (existUserFavorite.length > 0) {
        throw new BadRequestException(UserFavoriteException.ALREADY_FAVORS);
      }

      if (!doc.user) {
        doc.user = user?.id;
      }

      const newUserFavorite = await this._userFavoriteService.create(doc);
      return newUserFavorite;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Mutation(() => String, { name: 'cancelFavorsPartner' })
  async cancelFavorsPartner(@Args({ name: 'favoredUser' }) favoredUser: string): Promise<string> {
    const user = getCurrentUser();
    try {
      if (user?.id === favoredUser) {
        throw new BadRequestException(UserFavoriteException.CAN_NOT_CANCEL_FAVORITE_YOUR_SELF);
      }
      await this._userFavoriteService.userFavoriteRepository.delete({ favoredUser, user: user?.id });
      return favoredUser;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }
}
