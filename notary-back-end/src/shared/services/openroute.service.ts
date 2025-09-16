import type { IDirProfile, IGeoProfile } from '@interfaces/IOpenRoute';
import type { AxiosInstance, AxiosResponse } from 'axios';
import axios from 'axios';

export const getOpenRouteAxiosInstance = (): AxiosInstance =>
  axios.create({
    baseURL: 'https://api.openrouteservice.org/',
    headers: {
      Accept: 'application/json, application/geo+json, application/gpx+xml, img/png; charset=utf-8',
    },
  });

export const searchLocation = (address: string): Promise<AxiosResponse<IGeoProfile>> =>
  getOpenRouteAxiosInstance().get(`geocode/search?api_key=${process.env.OPEN_ROUTE_API_KEY}&text=${address}`);

export const getDirection = (fromCoordinate: number[], toCoordinate: number[]): Promise<AxiosResponse<IDirProfile>> =>
  getOpenRouteAxiosInstance().post(
    'v2/directions/driving-car',
    {
      coordinates: [fromCoordinate, toCoordinate],
      radiuses: [350, 1000], // 1000 meters radius search road
    },
    {
      headers: {
         
        Authorization: process.env.OPEN_ROUTE_API_KEY,
        'Content-Type': 'application/json; charset=utf-8',
      },
    },
  );
