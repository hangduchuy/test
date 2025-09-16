import LocationModule from '@modules/location/location.module';
import { UserModule } from '@modules/user/user.module';
import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import UsersLocationsEntity from './usersLocations.entity';
import UsersLocationsResolver from './usersLocations.resolver';
import UsersLocationsService from './usersLocations.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([UsersLocationsEntity]),
    forwardRef(() => LocationModule),
    forwardRef(() => UserModule),
  ],
  exports: [UsersLocationsService],
  providers: [UsersLocationsService, UsersLocationsResolver],
})
export default class UsersLocationsModule {}
