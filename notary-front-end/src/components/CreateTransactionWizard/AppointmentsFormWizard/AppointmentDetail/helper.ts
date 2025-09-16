import { FORMAT_DATE, FORMAT_DATE_TIME } from 'constants/days';
import moment from 'moment';
import type { INotaryAppointmentInputProps } from 'types/transaction';
import { getFormattedDate } from 'utils';

// eslint-disable-next-line @typescript-eslint/explicit-module-boundary-types
export const mapAppointmentInputToData = (input: INotaryAppointmentInputProps, id: string) => {
  const [appointmentDate] = getFormattedDate(input.date);
  const convertedAppointmentDate = moment(appointmentDate).format(FORMAT_DATE);
  return {
    [id]: {
      id,
      description: input.description,
      type: input.type,
      signatoryIds: input.signatoryIds,
      date: moment(`${convertedAppointmentDate} ${input.signedTime}`, FORMAT_DATE_TIME).toISOString(),
      address: {
        address1: input.address1,
        address2: input.address2,
        city: input.city,
        state: input.state,
        zip: input.zip,
        coordinate: [input.longtitude, input.latitude],
      },
      key: id,
      fileIds: input.fileIds || [],
      autoGenShippingLabel: input.autoGenShippingLabel,
      labelFiles: input.labelFiles,
      shippingOptions: input.shippingServiceType ? { serviceType: input.shippingServiceType } : undefined,
    },
  };
};
