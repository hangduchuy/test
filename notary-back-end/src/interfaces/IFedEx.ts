 
export interface IFedExTokenRequest {
  grant_type: string;
  client_id: string;
  client_secret: string;
  child_Key?: string;
  child_secret?: string;
}

export interface IFedExTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  expires_at: Date;
  scope: string;
}

export interface IFedExAddress {
  streetLines: string[];
  city: string;
  // https://developer.fedex.com/api/en-us/catalog/ship/v1/docs.html#:~:text=here%20to%20see-,State,-or%20Province%20Code
  stateOrProvinceCode: string;
  // https://developer.fedex.com/api/en-us/guides/api-reference.html#postalawarecountries
  postalCode?: number | string;
  // https://developer.fedex.com/api/en-us/guides/api-reference.html#countrycodes
  countryCode: string;
  residential?: boolean;
}

export interface IFedExContact {
  personName?: string;
  emailAddress?: string;
  phoneExtension?: string;
  phoneNumber: number | string;
  companyName?: string;
}

export interface IFedExTin {
  number?: string;
  tinType?:
    | 'PERSONAL_NATIONAL'
    | 'PERSONAL_STATE'
    | 'FEDERAL'
    | 'BUSINESS_NATIONAL'
    | 'BUSINESS_STATE'
    | 'BUSINESS_UNION';
  usage?: string;
  effectiveDate?: string;
  expirationDate?: string;
}

export enum ShippingServiceTypeEnum {
  PRIORITY_OVERNIGHT = 'PRIORITY_OVERNIGHT',
  STANDARD_OVERNIGHT = 'STANDARD_OVERNIGHT',
  FEDEX_2_DAY = 'FEDEX_2_DAY',
  FEDEX_GROUND = 'FEDEX_GROUND',
}
export interface IFedExCreateShipmentRequest {
  mergeLabelDocOption?: 'NONE' | 'LABELS_AND_DOCS' | 'LABELS_ONLY';
  requestedShipment: {
    shipDatestamp?: string; // YYYY-MM-DD
    totalDeclaredValue?: {
      amount: number;
      currency: string; // USD
    };
    shipper: {
      address: IFedExAddress;
      contact: IFedExContact;
      tins?: IFedExTin[];
    };
    recipients: {
      address: IFedExAddress;
      contact: IFedExContact;
      tins?: IFedExTin[];
      deliveryInstructions?: string;
    }[];
    pickupType: 'CONTACT_FEDEX_TO_SCHEDULE' | 'DROPOFF_AT_FEDEX_LOCATION' | 'USE_SCHEDULED_PICKUP';
    // https://developer.fedex.com/api/en-us/guides/api-reference.html#servicetypes
    serviceType: ShippingServiceTypeEnum;
    // https://developer.fedex.com/api/en-us/guides/api-reference.html#packagetypes
    packagingType: 'FEDEX_ENVELOPE'; // 1 lbs/0.5 KG
    shippingChargesPayment: {
      paymentType: 'SENDER' | 'RECIPIENT' | 'THIRD_PARTY' | 'COLLECT';
      // Optional when paymentType is SENDER
      payor: {
        responsibleParty: {
          address?: IFedExAddress;
          contact?: IFedExContact;
          accountNumber: {
            value: string;
          };
        };
      };
    };
    labelSpecification: {
      // https://developer.fedex.com/api/en-us/guides/api-reference.html#labelstocktypes
      labelStockType:
        | 'PAPER_4X6'
        | 'PAPER_4X675'
        | 'PAPER_4X8'
        | 'PAPER_4X9'
        | 'PAPER_7X475'
        | 'PAPER_85X11_BOTTOM_HALF_LABEL'
        | 'PAPER_85X11_TOP_HALF_LABEL'
        | 'PAPER_LETTER';
      imageType: 'PDF' | 'PNG';
    };
    requestedPackageLineItems: {
      weight: {
        units: 'LB';
        value: number;
      };
    }[];
  };
  labelResponseOptions: 'URL_ONLY' | 'LABEL';
  accountNumber: {
    value: string;
  };
}

export interface IFedExCreateShipmentResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  expires_at: Date;
  scope: string;
}

export interface IFedExShippingAccount {
  accountNo: string;
  [key: string]: any;
}
