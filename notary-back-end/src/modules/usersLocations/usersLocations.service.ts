import { AbstractService } from '@common/abstract.service';
import { CompanyRoleType, RoleType } from '@common/constants/user.constant';
import LocationEntity from '@modules/location/location.entity';
import LocationService from '@modules/location/location.service';
import { UserEntity } from '@modules/user/user.entity';
import { UserService } from '@modules/user/user.service';
import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, DeleteResult, FindConditions, In } from 'typeorm';
import { Repository } from 'typeorm';

import UsersLocationsEntity from './usersLocations.entity';

@Injectable()
export default class UsersLocationsService extends AbstractService<UsersLocationsEntity> {
  constructor(
    @InjectRepository(UsersLocationsEntity)
    public readonly usersLocationsRepository: Repository<UsersLocationsEntity>,
    @Inject(forwardRef(() => LocationService))
    public readonly locationService: LocationService,
    @Inject(forwardRef(() => UserService))
    public readonly userService: UserService,
  ) {
    super(usersLocationsRepository);
  }

  public getLocationAdminCondition(): {
    manageUsersPermission: boolean;
    manageLocationsPermission: boolean;
    clientPermission: boolean;
  } {
    return {
      manageLocationsPermission: false,
      manageUsersPermission: true,
      clientPermission: true,
    };
  }

  public getEmployeeCondition(): {
    manageUsersPermission: boolean;
    manageLocationsPermission: boolean;
    clientPermission: boolean;
  } {
    return {
      manageLocationsPermission: false,
      manageUsersPermission: false,
      clientPermission: true,
    };
  }

  public getNoAccessUserCondition(): {
    manageUsersPermission: boolean;
    manageLocationsPermission: boolean;
    clientPermission: boolean;
  } {
    return {
      manageLocationsPermission: false,
      manageUsersPermission: false,
      clientPermission: false,
    };
  }

  async checkManyCreateOrUpdate(
    filters: FindConditions<UsersLocationsEntity>[],
    updatedDocs: DeepPartial<UsersLocationsEntity>[],
    admin: UserEntity,
  ): Promise<void> {
    if (filters.length !== updatedDocs.length) {
      throw new Error('Invalid payload');
    }
    await Promise.all(filters.map((filter, ind) => this.checkCreateOrUpdate(filter, updatedDocs[ind], admin)));
  }

  async checkCreateOrUpdate(
    filter: FindConditions<UsersLocationsEntity>,
    updatedDoc: DeepPartial<UsersLocationsEntity>,
    admin: UserEntity,
  ): Promise<void> {
    // only company client use this api
    if (admin?.role !== RoleType.CLIENT) {
      throw new Error('Permission denied, this api is only for client company');
    }
    // filter required for this api
    if (!filter.location || !filter.user) {
      throw new Error('filter required');
    }
    // find user who need to grant privilege
    const user = await this.userService.findById(filter.user as string);
    // company admin and granted privilege user are different company
    if (user?.companyId !== admin.companyId) {
      throw new Error('Permission denied, different company');
    }
    // cant not grant privilege to super admin
    if (user?.companyRole === CompanyRoleType.ADMIN) {
      throw new Error('Permission denied, this user is super admin => cant grant privilege');
    }
    if (admin.companyRole === CompanyRoleType.REGULAR) {
      // check permission of location admin (location admin must have privilege at granted privilege location)
      if (
        !(await this.findOne({
          user: admin.id,
          location: filter.location,
          ...this.getLocationAdminCondition(),
        }))
      ) {
        throw new Error(
          `Permission denied, user '${admin.id}' try to grant privilege on location'${filter.location as string}'`,
        );
      }
    }
  }

  async createOrUpdateMany(
    filters: FindConditions<UsersLocationsEntity>[],
    updatedDocs: DeepPartial<UsersLocationsEntity>[],
  ): Promise<UsersLocationsEntity[]> {
    const results: UsersLocationsEntity[] = [];
    for (let ind = 0; ind < filters.length; ind++) {
      results.push(await this.createOrUpdate(filters[ind], updatedDocs[ind]));
    }
    return results;
  }

  async createOrUpdate(
    filter: FindConditions<UsersLocationsEntity>,
    updatedDoc: DeepPartial<UsersLocationsEntity>,
  ): Promise<UsersLocationsEntity> {
    // check create or update condition
    const existingPrivilege = await this.findOne({
      location: filter.location,
      user: filter.user,
    });
    if (existingPrivilege) {
      return this.update(
        {
          user: filter.user as string,
          location: filter.location as string,
        },
        {
          manageLocationsPermission: !!updatedDoc.manageLocationsPermission,
          manageUsersPermission: !!updatedDoc.manageUsersPermission,
          clientPermission: !!updatedDoc.clientPermission,
        },
      ) as unknown as UsersLocationsEntity;
    }
    return this.create({
      user: filter.user as string,
      location: filter.location as string,
      manageLocationsPermission: !!updatedDoc.manageLocationsPermission,
      manageUsersPermission: !!updatedDoc.manageUsersPermission,
      clientPermission: !!updatedDoc.clientPermission,
    });
  }

  /**
   * Get list UsersLocationsEntity[] if user is location admin at there
   * @param user UserEntity
   * @returns UsersLocationsEntity[]
   */
  getLocationsAdmin(user: UserEntity): Promise<UsersLocationsEntity[]> {
    return this.find({ user: user.id, ...this.getLocationAdminCondition() });
  }

  async getUserBelongToLocation(locationIds: string[], excludedUserIds?: string[]): Promise<UserEntity[]> {
    const queryBuilder = this.userService.userRepository
      .createQueryBuilder('user')
      .innerJoinAndSelect('user.userToLocations', 'usersLocations')
      .where('usersLocations.location In(:...locationIds)', { locationIds });
    if (excludedUserIds) {
      queryBuilder.andWhere('user.id NOT In(:...excludedUserIds)', { excludedUserIds });
    }
    return queryBuilder.getMany();
  }

  async getLocationsContainUser(userIds: string[], excludedLocationIds?: string[]): Promise<LocationEntity[]> {
    const queryBuilder = this.locationService.locationRepository
      .createQueryBuilder('location')
      .innerJoinAndSelect('location.locationToUsers', 'locationToUsers')
      .where('locationToUsers.user In(:...userIds)', { userIds });
    if (excludedLocationIds) {
      queryBuilder.andWhere('location.id NOT In(:...excludedLocationIds)', { excludedLocationIds });
    }
    return queryBuilder.getMany();
  }

  public async delete(filters: FindConditions<UsersLocationsEntity> | string[] | string): Promise<DeleteResult> {
    // TODO: wait typeorm update new version & replace these cases
    // ref this PR: https://github.com/typeorm/typeorm/pull/8403/commits/e1ff1c4467f0faa0449e07c4efa217385fef5b31
    const entities = await this.find(
      typeof filters === 'string'
        ? ({ id: filters } as unknown as FindConditions<UsersLocationsEntity>)
        : Array.isArray(filters)
          ? ({ id: In(filters) } as unknown as FindConditions<UsersLocationsEntity>)
          : filters,
    );

    const result = await this.usersLocationsRepository.softRemove(
      entities as unknown as DeepPartial<UsersLocationsEntity>[],
      {
        data: { action: 'soft-delete' },
      },
    );

    // remove main location if use set before
    if (entities.length > 0) {
      const relatedUsers = await this.userService.find({ id: In(entities.map((e) => e.user as string)) });
      const usersSetMainLocation = relatedUsers.filter((relatedUser) =>
        entities.some((e) => e.location === relatedUser.mainLocation),
      );

      if (usersSetMainLocation.length > 0) {
        const uUpdatedDocs: { mainLocation: string }[] = [];
        const uFilters = usersSetMainLocation.map((u) => {
          uUpdatedDocs.push({ mainLocation: null as any });
          return { id: u.id };
        });
        await this.userService.updateMany(uFilters, uUpdatedDocs);
      }
    }

    return { raw: result, affected: result.length };
  }
}
