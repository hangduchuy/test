import { ShippingServiceTypeEnum } from '@interfaces/IFedEx';

export const mockTestValidateShippingAccount = {
  shipper: {
    contact: {
      personName: 'SHIPPER NAME',
      phoneNumber: 1234567890,
      companyName: 'Shipper Company Name',
    },
    address: {
      streetLines: ['10 FedEx Parkway', 'Suite 302'],
      city: 'Beverly Hills',
      stateOrProvinceCode: 'CA',
      postalCode: 90210,
      countryCode: 'US',
    },
  },
  recipients: [
    {
      contact: {
        personName: 'RECIPIENT NAME',
        phoneNumber: 9612345671,
        companyName: 'Recipient Company Name',
      },
      address: {
        streetLines: ['University of Alabama', '739 University Blvd E'],
        city: 'Tuscaloosa',
        stateOrProvinceCode: 'AL',
        postalCode: 35401,
        countryCode: 'US',
      },
    },
  ],
  weight: 1,
  serviceType: ShippingServiceTypeEnum.PRIORITY_OVERNIGHT,
};
