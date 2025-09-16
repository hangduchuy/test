'use strict';

import { AbstractDto } from '@common/dto/AbstractDto';
import type { IAddress } from '@interfaces/IAddress';
import type { IFedExShippingAccount } from '@interfaces/IFedEx';

import type LocationEntity from '../location.entity';

export default class LocationDto extends AbstractDto {
  name: string;

  number: string;

  address: IAddress;

  company: unknown;

  returnShippingAccount: IFedExShippingAccount;

  constructor(location: LocationEntity) {
    super(location);

    this.name = location.name!;
    this.number = location.number!;
    this.address = location.address!;
    this.company = location.company;
    this.returnShippingAccount = location.returnShippingAccount;
  }
}
