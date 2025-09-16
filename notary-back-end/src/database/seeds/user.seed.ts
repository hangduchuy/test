import { UserConstant } from '@common/constants';
import { UserEntity } from '@modules/user/user.entity';
import type { Connection } from 'typeorm';
import type { Factory, Seeder } from 'typeorm-seeding';

const commonAdminFields = {
  //   password: 'admin@123',
  password: '$2b$10$GZYGA0yitVICq5A2aJFvW.4G7uuauyZMsWfLjP2Ocn7o4GvWhrI3y',
  role: UserConstant.RoleType.ADMIN,
  status: UserConstant.StatusType.ACTIVE,
  isVerified: true,
  firstName: 'Admin',
  lastName: 'Notarizeme',
  state: 'AZ',
  availabilityTimezone: 'America/Phoenix',
  address1: '111 W Monroe St, Phoenix, AZ 85003, USA',
  address2: '111 W Monroe St, Phoenix, AZ 85003, USA',
  city: 'Phoenix',
  zip: '85003',
};

const seeds = [
  {
    email: 'admin@notarizeme.com',
    ...commonAdminFields,
  },
  {
    email: 'admin@zigvy.com',
    ...commonAdminFields,
  },
];

export default class UserSeed implements Seeder {
  public async run(factory: Factory, connection: Connection): Promise<void> {
    await connection.createQueryBuilder().insert().into(UserEntity).values(seeds).orUpdate().orIgnore().execute();
  }
}
