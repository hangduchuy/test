import type { AxiosResponse } from 'axios';
import Axios from 'axios';

import ApiEndpoint from './apiEndpoint';

const shippingServiceMockGenerator = (accountNumber: string) => ({
  requestedShipment: {
    pickupType: 'USE_SCHEDULED_PICKUP',
    serviceType: 'PRIORITY_OVERNIGHT',
    packagingType: 'YOUR_PACKAGING',
    shipper: {
      address: {
        streetLines: ['10 FedEx Parkway', 'Suite 302'],
        city: 'Beverly Hills',
        stateOrProvinceCode: 'CA',
        postalCode: 90210,
        countryCode: 'US',
      },
      contact: {
        personName: 'SHIPPER NAME',
        phoneNumber: 1234567890,
        companyName: 'Shipper Company Name',
      },
    },
    recipients: {
      address: {
        streetLines: '-10 FedEx Parkway -Suite 302',
        city: 'Beverly Hills',
        stateOrProvinceCode: 'CA',
        postalCode: 90210,
        countryCode: 'US',
      },
      contact: {
        personName: 'SHIPPER NAME',
        phoneNumber: 9612345671,
        companyName: 'Shipper Company Name',
      },
    },
    shippingChargesPayment: {
      paymentType: 'SENDER',
      payor: {
        responsibleParty: {
          accountNumber: {
            value: accountNumber,
          },
        },
      },
    },
    labelSpecification: {
      labelStockType: 'PAPER_7X475',
      imageType: 'PDF',
    },
    requestedPackageLineItems: {
      weight: {
        units: 'LB',
        value: 68,
      },
    },
  },
  accountNumber: {
    value: accountNumber,
  },
});

export default class ShippingService {
  // temporarily unusable
  static getFedExLabel(fedExAccountNumber: string): Promise<AxiosResponse<any>> {
    return Axios.post<any, AxiosResponse<any>>(
      ApiEndpoint.fedExShippingServiceValidate,
      shippingServiceMockGenerator(fedExAccountNumber),
    );
  }
}
