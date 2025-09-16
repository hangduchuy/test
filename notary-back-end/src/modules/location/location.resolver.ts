import AbstractResolverFactory from '@common/abstract.resolver';
import CompanyEntity from '@modules/company/company.entity';
import CompanyService from '@modules/company/company.service';
import UsersLocationsEntity from '@modules/usersLocations/usersLocations.entity';
import UsersLocationsService from '@modules/usersLocations/usersLocations.service';
import { BadRequestException } from '@nestjs/common';
import { Args, Mutation, Parent, ResolveField, Resolver } from '@nestjs/graphql';
import { DeepPartial } from 'typeorm';

import LocationArgs from './dto/LocationArgs';
import LocationInput from './dto/LocationInput';
import LocationEntity from './location.entity';
import LocationService from './location.service';

const abstractResolver = AbstractResolverFactory(LocationEntity, LocationArgs, LocationInput);

@Resolver(() => LocationEntity)
export default class LocationResolver extends abstractResolver {
  constructor(
    public readonly locationService: LocationService,
    public readonly companyService: CompanyService,
    public readonly usersLocationsService: UsersLocationsService,
  ) {
    super(locationService);
  }

  @ResolveField(() => CompanyEntity, { nullable: true })
  async company(@Parent() location: LocationEntity) {
    return this.companyService.findOne({
      id: location.company as string,
    });
  }

  @ResolveField(() => [UsersLocationsEntity], { nullable: true })
  async usersLocations(
    @Parent() location: LocationEntity,
    @Args('user', { type: () => String, nullable: true }) user: string,
  ) {
    return this.usersLocationsService.find(
      user
        ? { user, location: location.id }
        : {
            location: location.id,
          },
    );
  }

  @Mutation(() => LocationEntity, { name: 'createLocationEntity' })
  async create(@Args('doc', { type: () => LocationInput }) doc: DeepPartial<LocationEntity>) {
    try {
      await this.locationService.checkCreatePermission(doc as LocationInput, true);
      return this._service.create(doc);
    } catch (err) {
      throw new BadRequestException(err.message || 'Fail');
    }
  }
}
