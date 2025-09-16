import { UserEntity } from '@modules/user/user.entity';
import UserGroupEntity from '@modules/userGroup/userGroup.entity';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import UserToGroupEntity from './userToGroup.entity';
import UserToGroupResolver from './userToGroup.resolver';
import UserToGroupService from './userToGroup.service';

@Module({
  imports: [TypeOrmModule.forFeature([UserToGroupEntity, UserGroupEntity, UserEntity])],
  exports: [UserToGroupService],
  providers: [UserToGroupService, UserToGroupResolver],
})
export default class UserToGroupModule {}
