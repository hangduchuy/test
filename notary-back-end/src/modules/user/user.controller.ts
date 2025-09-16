'use strict';

import { getCurrentUser } from '@common/utils/request-context';
import { Controller, Get, HttpCode, HttpStatus, UseGuards, UseInterceptors } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import AbstractController from '../../common/abstract.controller';
import { UserConstant } from '../../common/constants';
import { Roles } from '../../decorators/roles.decorator';
import { AuthGuard } from '../../guards/auth.guard';
import { RolesGuard } from '../../guards/roles.guard';
import { AuthUserInterceptor } from '../../interceptors/auth-user-interceptor.service';
import { UserEntity } from './user.entity';
import { UserService } from './user.service';

@Controller('users')
@ApiTags('users')
@UseGuards(AuthGuard, RolesGuard)
@UseInterceptors(AuthUserInterceptor)
@ApiBearerAuth()
export class UserController extends AbstractController<UserEntity> {
  constructor(private _userService: UserService) {
    super(_userService);
  }

  @Get('admin')
  @Roles(UserConstant.RoleType.ADMIN)
  @HttpCode(HttpStatus.OK)
  async admin(): Promise<string> {
    const user = getCurrentUser();

    return `Administrator ${user.firstName}`;
  }
}
