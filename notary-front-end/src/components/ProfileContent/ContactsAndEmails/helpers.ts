import cloneDeep from 'lodash/cloneDeep';
import get from 'lodash/get';
import type { IDataForMutations } from 'types/profile';

// Convert submitted data to records of correct-schema data for easier data mutation
export const getDataForMutations = (
  oldData: any[],
  newData: Record<string, any[]>,
  requiredKey: string,
  commonKeyValueNew?: Record<string, any>,
): IDataForMutations<any> => {
  const newDataKeys = Object.keys(newData);
  const updatedInfo = oldData?.reduce(
    (acc, oldD, index: number) => {
      const requiredData = get(newData, [requiredKey, index]);
      if (!requiredData) {
        acc.deleteFilter.push(oldD.id);
      } else {
        acc.updateFilter.push({ id: oldD.id });

        const updatedValue = newDataKeys.reduce(
          (accUpdatedValue, dataKey) => {
            const clonedAccUpdatedValue = cloneDeep(accUpdatedValue);
            clonedAccUpdatedValue[dataKey] = get(newData, [dataKey, index]) || oldD[dataKey];
            clonedAccUpdatedValue.priority = index;
            return clonedAccUpdatedValue;
          },
          {} as Record<string, any>,
        );

        acc.updatedValue.push(updatedValue);
      }
      return acc;
    },
    {
      updateFilter: [],
      updatedValue: [],
      deleteFilter: [],
      newData: [],
    } as IDataForMutations<any>,
  );

  if (newData[requiredKey]) {
    const newCreatedValue = newData[requiredKey].slice(oldData.length).map((d, index: number) => {
      const newValue = newDataKeys.reduce(
        (accNewValues, dataKey) => {
          let clonedAccNewValues = cloneDeep(accNewValues);
          clonedAccNewValues[dataKey] = get(newData, [dataKey, index + oldData.length]);
          if (commonKeyValueNew) {
            clonedAccNewValues = { ...clonedAccNewValues, ...commonKeyValueNew };
          }
          clonedAccNewValues.priority = updatedInfo.updatedValue.length + index;
          return clonedAccNewValues;
        },
        {} as Record<string, any>,
      );
      return newValue;
    });
    updatedInfo.newData = newCreatedValue;
  }

  return updatedInfo;
};

// ie: data from db: otherEmails: [{address, type}]
// data from submitted values:{otherEmails-address: [string], otherEmails-type:[string]}
// this function is to convert submitted values to {address: [string], type: [string]}
// to match the schema for data mutations
export const convertToCorrectFormatData = (data: Record<string, any[]>, baseKey: string) =>
  Object.entries(data).reduce(
    (acc, [k, d]) => {
      const [base, key] = k.split('-');
      if (base === baseKey) {
        if (key) {
          acc[key] = d.filter((f) => !!f);
        }
      }
      return acc;
    },
    {} as Record<string, any>,
  );
