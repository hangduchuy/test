import type { CustomDecorator } from '@nestjs/common';
import { SetMetadata } from '@nestjs/common';

import type { UserConstant } from '../common/constants';

 
export const Roles = (...roles: UserConstant.RoleType[]): CustomDecorator<string> => SetMetadata('roles', roles);
