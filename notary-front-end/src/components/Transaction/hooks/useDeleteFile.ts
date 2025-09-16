import { useMutation } from '@apollo/client';
import { DELETE_FILE_SINGLE } from 'services/graphql/mutations/files';
import type { GeneralFunction } from 'types/common';
import type { IFile } from 'types/file';
import { defaultNotification } from 'utils';

type UseDeleteFile = (
  refetch?: GeneralFunction,
) => {
  onDeleteFileClick: GeneralFunction;
};

export const useDeleteFile: UseDeleteFile = (refetch) => {
  const [deleteFile] = useMutation(DELETE_FILE_SINGLE);
  const onDeleteFileClick = async (file?: IFile, callback?: GeneralFunction) => {
    try {
      await deleteFile({ variables: { id: file?.id || '' } });
      defaultNotification({ success: 'Delete file successfully!' });
      refetch?.();
    } catch (err) {
      defaultNotification({ failure: 'Something went wrong! Please try again.' });
    }
    callback?.();
  };

  return { onDeleteFileClick };
};
