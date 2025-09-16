'use strict';

import type { ShippingServiceTypeEnum } from './IFedEx';

export interface IShippingOptions {
  serviceType?: ShippingServiceTypeEnum;
}
