import CompanyEntity from '@modules/company/company.entity';
import LocationEntity from '@modules/location/location.entity';
import TransactionEntity from '@modules/transaction/transaction.entity';
import { UserEntity } from '@modules/user/user.entity';

export const allowSearchEntities = {
  user: UserEntity,
  location: LocationEntity,
  company: CompanyEntity,
  transaction: TransactionEntity,
};
