import UserToGroupModule from '@modules/userToGroup/userToGroup.module';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import UserGroupEntity from './userGroup.entity';
import UserGroupResolver from './userGroup.resolver';
import UserGroupService from './userGroup.service';

@Module({
  imports: [TypeOrmModule.forFeature([UserGroupEntity]), UserToGroupModule],
  exports: [UserGroupService],
  providers: [UserGroupService, UserGroupResolver],
})
export default class UserGroupModule {}
