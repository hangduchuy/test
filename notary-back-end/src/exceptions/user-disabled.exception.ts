'use strict';

import { NotFoundException } from '@nestjs/common';

export class UserDisabledException extends NotFoundException {
  constructor(error?: string) {
    super('error.user_disabled', error);
  }
}
