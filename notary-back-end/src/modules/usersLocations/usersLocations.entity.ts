import { AbstractEntity } from '@common/abstract.entity';
import LocationEntity from '@modules/location/location.entity';
import { UserEntity } from '@modules/user/user.entity';
import { Field, ObjectType } from '@nestjs/graphql';
import { Column, Entity, ManyToOne } from 'typeorm';

@Entity({ name: 'users_locations' })
@ObjectType('UsersLocations')
export default class UsersLocationsEntity extends AbstractEntity {
  @Column({ default: false, name: 'manage_users_permission' })
  @Field()
  manageUsersPermission: boolean;

  @Column({ default: false, name: 'manage_locations_permission' })
  @Field()
  manageLocationsPermission: boolean;

  @Column({ default: false, name: 'client_permission' })
  @Field()
  clientPermission: boolean;

  @Column({ name: 'user_id', nullable: false })
  @ManyToOne(() => UserEntity, (user) => user.userToLocations, { nullable: false })
  user: unknown;

  @Column({ name: 'location_id', nullable: false })
  @ManyToOne(() => LocationEntity, (location) => location.locationToUsers, { nullable: false })
  location: unknown;

  @Field()
  get isLocationAdmin(): boolean {
    return !this.manageLocationsPermission && this.manageUsersPermission && this.clientPermission;
  }

  @Field()
  get isEmployee(): boolean {
    return !this.manageLocationsPermission && !this.manageUsersPermission && this.clientPermission;
  }

  @Field()
  get isNone(): boolean {
    return !this.manageLocationsPermission && !this.manageUsersPermission && !this.clientPermission;
  }
}
