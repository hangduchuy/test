import { extractNumberFromString } from '@common/utils/string.utils';
import { IAddress, IAddressSchema } from '@interfaces/IAddress';
import {
  IFedExAddress,
  IFedExContact,
  IFedExCreateShipmentRequest,
  IFedExTin,
  IFedExTokenRequest,
  IFedExTokenResponse,
  ShippingServiceTypeEnum,
} from '@interfaces/IFedEx';
import ContactEntity from '@modules/contact/contact.entity';
import { Injectable } from '@nestjs/common';
import axios, { AxiosInstance, AxiosResponse } from 'axios';
import moment from 'moment';
import qs from 'qs';
import { MyConfigService } from 'src/myConfigService/myConfig.service';
import util from 'util';
import { v4 } from 'uuid';

@Injectable()
export class FedExService {
  private _axiosAPI: AxiosInstance;

  private _axiosAuth: AxiosInstance;

  private _accessToken?: IFedExTokenResponse;

  constructor(public readonly myConfigService: MyConfigService) {
    this._axiosAPI = axios.create({
      baseURL: this.myConfigService.data.fedex.apiUrl,
      headers: {
        'Content-Type': 'application/json',
      },
    });
    this._axiosAuth = axios.create({
      baseURL: this.myConfigService.data.fedex.authUrl,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
  }

  async getAccessToken(): Promise<IFedExTokenResponse> {
    // try to get exists token
    if (this._accessToken) {
      if (moment().isBefore(this._accessToken.expires_at)) {
        return this._accessToken;
      }
    }
    // try to get new token
    const timeMark = moment();
    const { data } = await this._axiosAuth.post<IFedExTokenRequest, AxiosResponse<IFedExTokenResponse>>(
      'token',
      qs.stringify({
        grant_type: 'client_credentials',
        client_id: this.myConfigService.data.fedex.apiKey,
        client_secret: this.myConfigService.data.fedex.secretKey,
      }),
    );
    data.expires_at = timeMark.add(data.expires_in, 's').toDate();
    this._accessToken = data;
    return data;
  }

  async createShipment(
    shipper: {
      address: IFedExAddress;
      contact: IFedExContact;
      tins?: IFedExTin[];
    },
    recipients: {
      address: IFedExAddress;
      contact: IFedExContact;
      tins?: IFedExTin[];
      deliveryInstructions?: string;
    }[],
    accountNo: string,
    packageWeight: number,
    serviceType: ShippingServiceTypeEnum,
  ): Promise<any> {
    const transactionShippingId = v4();
    const reqData = {
      labelResponseOptions: 'LABEL',
      requestedShipment: {
        shipper,
        recipients,
        serviceType,
        packagingType: 'FEDEX_ENVELOPE',
        pickupType: 'USE_SCHEDULED_PICKUP',
        shippingChargesPayment: {
          paymentType: 'RECIPIENT',
          payor: {
            responsibleParty: {
              accountNumber: {
                value: accountNo,
              },
            },
          },
        },
        labelSpecification: {
          imageType: 'PDF',
          labelStockType: 'PAPER_4X9',
        },
        requestedPackageLineItems: [
          {
            weight: {
              value: packageWeight,
              units: 'LB',
            },
          },
        ],
      },
      accountNumber: {
        value: accountNo,
      },
    } as IFedExCreateShipmentRequest;
    console.log('request create shipping', util.inspect(reqData, { colors: true, depth: 10 }));
    try {
      const { data } = await this._axiosAPI.post<{ data: any }>('shipments', reqData, {
        headers: {
          Authorization: `Bearer ${(await this.getAccessToken()).access_token}`,
          'x-locale': 'en_US',
          'x-customer-transaction-id': transactionShippingId,
        },
      });
      return data;
    } catch (err) {
      const errorData = err?.response?.data ? err.response.data : err;
      throw new Error(JSON.stringify(errorData, null, 2));
    }
  }

  async validateShipment(
    shipper: {
      address: IFedExAddress;
      contact: IFedExContact;
      tins?: IFedExTin[];
    },
    recipients: {
      address: IFedExAddress;
      contact: IFedExContact;
      tins?: IFedExTin[];
      deliveryInstructions?: string;
    }[],
    accountNo: string,
    packageWeight: number,
    serviceType: ShippingServiceTypeEnum,
  ): Promise<any> {
    const transactionShippingId = v4();
    const reqData = {
      requestedShipment: {
        shipper,
        recipients,
        serviceType,
        packagingType: 'FEDEX_ENVELOPE',
        pickupType: 'USE_SCHEDULED_PICKUP',
        shippingChargesPayment: {
          paymentType: 'RECIPIENT',
          payor: {
            responsibleParty: {
              accountNumber: {
                value: accountNo,
              },
            },
          },
        },
        labelSpecification: {
          imageType: 'PDF',
          labelStockType: 'PAPER_4X9',
        },
        requestedPackageLineItems: [
          {
            weight: {
              value: packageWeight,
              units: 'LB',
            },
          },
        ],
      },
      accountNumber: {
        value: accountNo,
      },
    } as IFedExCreateShipmentRequest;
    console.log('request validate shipping', util.inspect(reqData, { colors: true, depth: 10 }));
    try {
      const { data } = await this._axiosAPI.post<{ data: any }>('shipments/packages/validate', reqData, {
        headers: {
          Authorization: `Bearer ${(await this.getAccessToken()).access_token}`,
          'x-locale': 'en_US',
          'x-customer-transaction-id': transactionShippingId,
        },
      });
      return data;
    } catch (err) {
      const errorData = err?.response?.data ? err.response.data : err;
      throw new Error(JSON.stringify(errorData, null, 2));
    }
  }

  async cancelShipment(accountNo: string, trackingNumber: string): Promise<any> {
    try {
      const transactionShippingId = v4();
      const reqData = {
        trackingNumber,
        accountNumber: accountNo,
        senderCountryCode: 'US',
        deletionControl: 'DELETE_ONE_PACKAGE',
      };
      const { data } = await this._axiosAPI.put<{ data: any }>('shipments/cancel', reqData, {
        headers: {
          Authorization: `Bearer ${(await this.getAccessToken()).access_token}`,
          'x-locale': 'en_US',
          'x-customer-transaction-id': transactionShippingId,
        },
      });
      return data;
    } catch (err) {
      const errorData = err?.response?.data ? err.response.data : err;
      throw new Error(JSON.stringify(errorData, null, 2));
    }
  }

  extractResponse(data: any): { trackingNumber: string; encodedLabel: string } {
    const transactionShipment = data?.output?.transactionShipments[0];
    if (!transactionShipment) {
      console.log(util.inspect(data, { colors: true, depth: 10 }));
      throw new Error('Some thing went wrong');
    }
    const pieceResponse = transactionShipment?.pieceResponses?.[0];
    if (!pieceResponse) {
      console.log(util.inspect(transactionShipment, { colors: true, depth: 10 }));
      throw new Error('Some thing went wrong with pieceResponses');
    }
    const { trackingNumber, packageDocuments } = pieceResponse;
    const encodedLabel = packageDocuments?.[0]?.encodedLabel;
    if (typeof trackingNumber !== 'string' || typeof encodedLabel !== 'string') {
      console.log(util.inspect(pieceResponse, { colors: true, depth: 10 }));
      throw new Error('Some thing went wrong with label');
    }
    return { trackingNumber, encodedLabel };
  }

  mapAddress(originalAddress: IAddress): IFedExAddress {
    const { error } = IAddressSchema.validate(originalAddress);
    if (error) {
      throw error;
    }
    return {
      streetLines: [
        ...this.extractStreetLines(originalAddress.address1),
        ...this.extractStreetLines(originalAddress.address2),
      ],
      city: originalAddress.city,
      stateOrProvinceCode: originalAddress.state,
      countryCode: 'US', // default
      ...((originalAddress.zip?.length ?? 0 > 0) ? { postalCode: originalAddress.zip } : {}),
    };
  }

  findContact(contacts: ContactEntity[] = []): ContactEntity {
    const found = contacts.find((c) => extractNumberFromString(c.number).length === 10);
    if (!found) {
      throw new Error('Could not find contact which has number with length 10 digit');
    }
    return found;
  }

  extractStreetLines(address = ''): string[] {
    return address
      .split(/[.,-]/)
      .map((s) => s.trim())
      .filter((s) => s.length > 1);
  }
}
