import type { NamedExoticComponent } from 'react';
import type { GeneralFunction } from 'types/common';
import type { ILocation } from 'types/location';
import type { IUser } from 'types/user';

export interface ILocationTabDetailProps {
  location: ILocation;
  users?: IUser[];
  refetchLocationData: GeneralFunction;
}

export interface ILocationTabsData {
  component: NamedExoticComponent<ILocationTabDetailProps>;
  title: string;
}
