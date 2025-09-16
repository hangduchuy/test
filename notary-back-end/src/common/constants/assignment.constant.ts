'use strict';

export enum AssignmentStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  NEGOTIATING = 'NEGOTIATING',
  REJECTED = 'REJECTED',
}

export const filteredAssignmentsQuerySQL = `
    SELECT
        id,
        status,
        "created_at" as "createdAt",
        "created_at" as "updatedAt",
        "notary_id" as "notary",
        "appointment_id" as "appointment"
    FROM (
        SELECT *,
        ROW_NUMBER() OVER (PARTITION BY "notary_id","appointment_id" ORDER BY "created_at" DESC) AS row_num
        FROM "appointment_assignments"
    ) subquery
    WHERE row_num = 1
`;

export const filteredAssignmentByAppointmentIdSQL = (appointmentId: string[]) =>
  `${filteredAssignmentsQuerySQL} AND appointment_id IN  (${appointmentId.map((id) => `'${id}'`).join(',')})`;

export const TIME_TO_WAIT_FOR_NOTARY = 30000; // milliseconds
