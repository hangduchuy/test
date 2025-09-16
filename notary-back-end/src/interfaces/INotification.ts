'use strict';

import type { IAddress } from './IAddress';

export interface IInvitationData {
  detail: {
    description: string;
    date: Date;
    address: IAddress;
    distance?: number;
    price: number;
    notarySystemFee: number;
    notaryFeePercentage: number;
    duration: number;
    currentAppointments: {
      date: Date;
      address: IAddress;
      description: string;
      distance?: number;
      price: number;
      duration: number;
    }[];
  };
}

export type INotificationDevice = {
  [id: string]: string; // deviceId: token
};

export type INotificationSettings = {
  devices: INotificationDevice;
};
