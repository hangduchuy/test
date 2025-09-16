import { createSelector } from 'reselect';

import type { RootState } from '../types';

export default class SelectedAppointmentContactSelectors {
  static selectAppointmentContact = (state: RootState) => state.selectedAppointmentContact;

  static getSelectedAppointmentContactDescription = createSelector(
    [SelectedAppointmentContactSelectors.selectAppointmentContact],
    (state) => state.description,
  );
}
