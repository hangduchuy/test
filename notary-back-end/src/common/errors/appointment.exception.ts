export enum AppointmentException {
  LACK_FEEDBACK_OR_DOCUMENT_REJECTED = 'Due to the rejection of the returned document or lack of feedback, the appointment cannot be completed.',
  CAN_NOT_UPDATE_PRICE = 'Update appointment price unsuccessfully',
  CAN_NOT_AUTO_ASSIGN = "Appointment can't automate assign right now",
  APPROVED_BEFORE = 'Appointment has been APPROVED before',
  CAN_NOT_ADD_INITIAL_DOCUMENT = 'Appointments has been completed so can not add initial document for them',
  CREATE_ERROR = 'Error occurred while creating appointment',
  UPDATE_NOT_ALLOWED = 'Can not update completed appointment',
  NOT_FOUND = "Appointment's not found",
  UPDATE_ERROR = 'Error occurred while updating appointment',
  ALREADY_COMPLETED = "Appointment's already completed",
}
