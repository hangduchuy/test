import { AbstractService } from '@common/abstract.service';
import { CompanyRoleType, RoleType } from '@common/constants/user.constant';
import { PageOptionsDto } from '@common/dto/PageOptionsDto';
import { getCurrentUser } from '@common/utils/request-context';
import { ElasticsearchService } from '@modules/elasticsearch/elasticsearch.service';
import UserArgs from '@modules/user/dto/UserArgs';
import { UserEntity } from '@modules/user/user.entity';
import UsersLocationsEntity from '@modules/usersLocations/usersLocations.entity';
import UsersLocationsService from '@modules/usersLocations/usersLocations.service';
import { BadRequestException, forwardRef, Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { validate } from 'class-validator';
import DataLoader from 'dataloader';
import { DeepPartial, FindConditions, FindManyOptions, In, Not, Repository } from 'typeorm';

import LocationInput from './dto/LocationInput';
import LocationEntity from './location.entity';

@Injectable()
export default class LocationService extends AbstractService<LocationEntity> {
  constructor(
    @InjectRepository(LocationEntity)
    public readonly locationRepository: Repository<LocationEntity>,
    @InjectRepository(UserEntity)
    public readonly userRepository: Repository<UserEntity>,
    @Inject(forwardRef(() => UsersLocationsService))
    public readonly usersLocationsService: UsersLocationsService,
    public readonly elsService: ElasticsearchService,
  ) {
    super(locationRepository);
  }

  async checkCreatePermission(doc: LocationInput, ignoreCheckLocation = false): Promise<void> {
    const user = getCurrentUser();
    if (user?.companyRole !== CompanyRoleType.ADMIN || !user?.companyId) {
      throw new Error('Permission denied, only super admin can create location | company was not setup');
    }
    if (doc.usersLocations) {
      const tasks: any[] = [];
      doc.usersLocations.forEach((userLocation) => {
        // company's locations
        if (!ignoreCheckLocation) {
          tasks.push(this.locationRepository.findOneOrFail({ id: userLocation.location, company: user.companyId }));
        }
        // company's users (not super client)
        tasks.push(
          this.userRepository.findOneOrFail({
            id: userLocation.user,
            company: user.companyId,
            companyRole: Not(CompanyRoleType.ADMIN),
          }),
        );
      });
      await Promise.all(tasks);
    }
  }

  public async create(doc: DeepPartial<LocationEntity>): Promise<LocationEntity> {
    const user = getCurrentUser();
    const saveEntity = this.locationRepository.create({ ...doc, company: user?.companyId });

    const errors = await validate(saveEntity);
    if (errors.length) {
      throw new BadRequestException(JSON.stringify(errors[0].constraints));
    }

    const location = await this.locationRepository.save(saveEntity as any);

    if (user?.role === RoleType.CLIENT && user?.companyRole === CompanyRoleType.ADMIN) {
      const companyLocations = await this.find({ company: user.companyId });
      if (companyLocations.length === 1) {
        await this.userRepository.update({ id: user.id }, { mainLocation: companyLocations[0].id });
      }
    }

    // create usersLocations entity
    if ((doc as LocationInput).usersLocations) {
      await this.usersLocationsService.createMany(
        ((doc as LocationInput).usersLocations as unknown as UsersLocationsEntity[]).map(
          (e) =>
            ({
              ...e,
              location: location.id,
            }) as UsersLocationsEntity,
        ),
      );
    }

    return location;
  }

  public async findWithPagination(
    filter: FindManyOptions<LocationEntity>,
    pageOptionsDto: PageOptionsDto,
    query?: string,
  ): Promise<[LocationEntity[], number]> {
    const user = getCurrentUser();
    if (user?.role !== RoleType.CLIENT || !user?.companyId) {
      throw new BadRequestException('Permission denied or company was not setup');
    }

    const { order, ...restFilter } = filter;

    // ============== Search full text ============
    const idsFilter: { id?: any } = {};
    if (query && query?.length > 0) {
      const originalFilterId = (restFilter as UserArgs).id;
      const combineFilterIds = await this.elsService.combineFilterIds(
        [LocationEntity],
        originalFilterId ? { [LocationEntity.elsIndex]: [originalFilterId] } : {},
        query,
        [
          {
            match_phrase: {
              company: user.companyId, // only get user company's locations
            },
          },
        ],
      );
      if (combineFilterIds[LocationEntity.elsIndex].length === 0) {
        // match nothing
        return [[], 0];
      }
      idsFilter.id =
        combineFilterIds[LocationEntity.elsIndex].length > 1
          ? In(combineFilterIds[LocationEntity.elsIndex])
          : combineFilterIds[LocationEntity.elsIndex][0];
    }

    // find and count
    return this.locationRepository.findAndCount({
      order,
      where: { ...restFilter, company: user.companyId, ...idsFilter },
      take: pageOptionsDto.take,
      skip: pageOptionsDto.skip,
    });
  }

  public async update(
    filter: FindConditions<LocationEntity>,
    updatedDoc: DeepPartial<LocationEntity>,
  ): Promise<LocationEntity> {
    const user = getCurrentUser();
    if (user?.companyRole !== CompanyRoleType.ADMIN) {
      throw new BadRequestException('Permission denied, only super admin can edit location');
    }

    const doc = await this.findOne({ ...filter, company: user.companyId });
    if (!doc) {
      throw new BadRequestException('Location could not found');
    }

    Object.keys(updatedDoc).forEach((key) => {
      (doc as any)[key] = (updatedDoc as any)[key];
    });

    const errors = await validate(doc);
    if (errors.length) {
      throw new BadRequestException(JSON.stringify(errors[0].constraints));
    }

    return this.locationRepository.save(doc as any) as any;
  }

  async getPermittedLocationIds(userId: string): Promise<string[]> {
    const permittedLocations = await this.createQueryBuilder(this.entityAlias)
      .select([`${this.entityAlias}.id`])
      .setParameters({ userId })
      .innerJoin('location.locationToUsers', 'locationToUsers', 'locationToUsers.user = :userId')
      .getMany();

    return permittedLocations.map((permittedLocation) => permittedLocation.id);
  }

  async getByIds(locationIds: string[]): Promise<LocationEntity[]> {
    const locations = await this.createQueryBuilder()
      .where(`${this.entityAlias}.id IN(:...locationIds)`, { locationIds })
      .getMany();

    return locationIds.map((locationId) => locations.find((location) => location.id === locationId) || null) as any;
  }

  createLoader() {
    return {
      getByIds: new DataLoader<string, LocationEntity>((ids: string[]) => this.getByIds(ids)),
    };
  }
}
