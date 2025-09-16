'use strict';

import { NotFoundException } from '@nestjs/common';

export class NoLocationAssignedException extends NotFoundException {
  constructor(error?: string) {
    super('error.no_location_assigned', error);
  }
}
