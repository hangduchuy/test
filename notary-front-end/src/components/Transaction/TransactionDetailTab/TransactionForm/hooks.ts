import { useMutation } from '@apollo/client';
import useUploadTransactionAppointmentFile from 'hooks/useUploadTransactionAppointmentFile';
import {
  ICreateAppointmentInput,
  IUpdateAppointmentInput,
  useCreateAppointmentMutation,
  useUpdateAppointmentMutation,
} from 'services/graphql/_generated_/hooks-types';
import { DELETE_APPOINTMENT, UPDATE_APPOINTMENT } from 'services/graphql/mutations/appointments';
import { DocumentSubType, IFile } from 'types/file';

import type { UseAppointmentMutations } from '../../../CreateTransactionWizard/AppointmentsFormWizard/AppointmentDetail/types';

export const useAppointmentMutations: UseAppointmentMutations = ({
  callbacksOnCreate,
  callbacksOnUpdate,
  callbacksOnDelete,
  selectedAppointment,
}) => {
  const [updateAppointment, { loading: updateAppointmentLoading }] = useUpdateAppointmentMutation();
  const [createAppointment, { loading: createAppointmentLoading }] = useCreateAppointmentMutation();
  const [deleteAppointment] = useMutation(DELETE_APPOINTMENT);

  const {
    uploadDocument,
    uploadPercentage,
    loading: uploadLabelLoading,
  } = useUploadTransactionAppointmentFile({
    showPercentage: true,
  });

  const callCreateAppointmentMutation = async (
    input: ICreateAppointmentInput,
    labelFiles: IFile[],
    actionString?: string,
  ) => {
    try {
      const { data: appointmentResponse } = await createAppointment({
        variables: {
          input,
        },
      });
      const newAppointmentId = appointmentResponse?.createAppointment?.id;
      if (!newAppointmentId) {
        callbacksOnCreate?.callbackOnFailure?.('Create Appointment unsuccessfully');
        return '';
      }

      if (!input.autoGenShippingLabel && labelFiles && labelFiles.length > 0) {
        await uploadDocument({
          files: labelFiles as any,
          transactionId: input.transactionId,
          appointmentIds: [newAppointmentId],
          subType: DocumentSubType.SHIPPING_LABEL,
          callbacks: {
            success: () => callbacksOnCreate?.callbackOnSuccess?.(actionString),
            fail: (err) => callbacksOnCreate?.callbackOnFailure?.(err),
          },
        });
        return newAppointmentId;
      }
      callbacksOnCreate?.callbackOnSuccess?.(actionString);
      return newAppointmentId;
    } catch (err: any) {
      // do nothing
      callbacksOnCreate?.callbackOnFailure?.(err);
      return '';
    }
  };
  const callUpdateAppointmentMutation = async (
    input: IUpdateAppointmentInput,
    labelFiles: IFile[],
    transactionId?: string,
  ) => {
    try {
      if (!selectedAppointment) {
        throw new Error('Selected appointment is not valid');
      }
      // Determine if the label file has changed
      const [labelFile] = labelFiles;
      const isLabelFileChanged = !!(labelFile as any)?.originFileObj;

      const updatedFileIds = [...(input.fileIds || []), ...(!isLabelFileChanged ? [(labelFile as any).uid] : [])];

      await updateAppointment({
        variables: {
          input: {
            ...input,
            fileIds: updatedFileIds,
          },
        },
      });

      const successMessage = 'Update appointment successfully';
      //TODO: Need to refactor to use signS3Url and handle fileIds to updateAppointment input
      if (!input.autoGenShippingLabel && isLabelFileChanged) {
        await uploadDocument({
          transactionId,
          files: labelFiles as any,
          appointmentIds: [selectedAppointment!.id || ''],
          subType: DocumentSubType.SHIPPING_LABEL,
          existedFiles: selectedAppointment.labelFiles,
          callbacks: {
            success: () => callbacksOnUpdate?.callbackOnSuccess?.(successMessage),
            fail: (err) => callbacksOnUpdate?.callbackOnFailure?.(err),
          },
        });
      } else {
        callbacksOnUpdate?.callbackOnSuccess?.(successMessage);
      }
    } catch (error: any) {
      callbacksOnUpdate?.callbackOnFailure?.(error?.message || error);
    }
  };

  const callDeleteAppointmentMutation = async (appointmentId: string, actionString?: string) => {
    if (!selectedAppointment) return;
    try {
      await deleteAppointment({
        variables: {
          id: appointmentId,
        },
      });
      callbacksOnDelete?.callbackOnSuccess?.(actionString);
    } catch (err: any) {
      callbacksOnDelete?.callbackOnFailure?.(err);
    }
  };

  return {
    callCreateAppointmentMutation,
    callDeleteAppointmentMutation,
    callUpdateAppointmentMutation,
    uploadPercentage,
    uploadLabelLoading,
    updateAppointmentLoading,
    createAppointmentLoading,
  };
};
