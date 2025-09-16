import type { ILocation } from 'types/location';
import type { IService, ITransactionType } from 'types/services';
import type { IAddress } from 'types/transaction';

export const generateTransactionTypeOptions = (transactionTypesData: ITransactionType[]) =>
  transactionTypesData.map((transactionType) => ({
    value: transactionType.id,
    label: transactionType.name,
  }));

export const generateServiceTypeAndTransactionTypeOptions = (serviceTypesData: IService[]) =>
  serviceTypesData
    .map((serviceType) => ({
      value: serviceType.id,
      title: serviceType.name,
      disabled: true,
      children:
        Array.isArray(serviceType.transactionTypesByClientCompany) &&
        serviceType.transactionTypesByClientCompany.length > 0
          ? serviceType.transactionTypesByClientCompany.map((item) => ({
              value: item.id,
              title: item.name,
            }))
          : undefined,
    }))
    .filter((item) => (item.children?.length ?? 0) > 0);

type GetAddressByLocationId = (input: { locations?: ILocation[]; locationId: string }) => IAddress | undefined;
export const getAddressByLocationId: GetAddressByLocationId = ({ locationId, locations }) => {
  const location = locations?.find((locationElement) => locationElement.id === locationId);
  return location?.address;
};
