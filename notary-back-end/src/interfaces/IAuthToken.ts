'use strict';

import type { TokenType } from '@common/constants/token.constant';

export interface IAuthToken {
  id: string;
  type: TokenType;
}
