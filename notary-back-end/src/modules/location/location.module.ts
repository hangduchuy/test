import CompanyModule from '@modules/company/company.module';
import { UserEntity } from '@modules/user/user.entity';
import UsersLocationsModule from '@modules/usersLocations/usersLocations.module';
import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import LocationEntity from './location.entity';
import LocationResolver from './location.resolver';
import LocationService from './location.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([LocationEntity, UserEntity]),
    forwardRef(() => CompanyModule),
    forwardRef(() => UsersLocationsModule),
  ],
  exports: [LocationService],
  providers: [LocationService, LocationResolver],
})
export default class LocationModule {}
