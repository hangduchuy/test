import { createSelector } from 'reselect';

import type { RootState } from '../types';

export default class FileSelectors {
  static selectFile = (state: RootState) => state.file;

  static getLoading = createSelector([FileSelectors.selectFile], (file) => file.isUploading);

  static getError = createSelector([FileSelectors.selectFile], (file) => file.error);
}
