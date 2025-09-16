'use strict';

import { AbstractDto } from '@common/dto/AbstractDto';

import type UsersLocationsEntity from '../usersLocations.entity';

export default class UsersLocationsDto extends AbstractDto {
  manageUsersPermission: boolean;

  manageLocationsPermission: boolean;

  clientPermission: boolean;

  user: unknown;

  location: unknown;

  isLocationAdmin: boolean;

  isEmployee: boolean;

  isNone: boolean;

  constructor(usersLocations: UsersLocationsEntity) {
    super(usersLocations);

    this.manageLocationsPermission = usersLocations.manageLocationsPermission;
    this.manageUsersPermission = usersLocations.manageUsersPermission;
    this.clientPermission = usersLocations.clientPermission;
    this.user = usersLocations.user;
    this.location = usersLocations.location;
    this.isLocationAdmin = usersLocations.isLocationAdmin;
    this.isEmployee = usersLocations.isEmployee;
    this.isNone = usersLocations.isNone;
  }
}
