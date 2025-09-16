import { useMutation } from '@apollo/client';
import { ConfirmButton } from 'components/common/DefaultFormButton';
import { InputComponent } from 'components/common/Input';
import { useYupForm } from 'hooks/useYupForm';
import React from 'react';
import { CREATE_NEGOTIATION } from 'services/graphql/mutations/negotiation';
import type { IAssignment } from 'types/appointmentAssignments';
import { AssignmentStatus } from 'types/appointmentAssignments';
import type { GeneralFunction } from 'types/common';
import { INPUT_TYPE, LABEL_TYPE } from 'types/input';
import { defaultNotification } from 'utils';
import * as Yup from 'yup';

const schema = Yup.object({
  reason: Yup.string().required('Required').default(''),
});

const CancelAppointmentForm: React.FC<{
  assignment?: IAssignment;
  refetch?: GeneralFunction;
  closeModal?: GeneralFunction;
}> = ({ assignment, closeModal, refetch }) => {
  const [createNegotiation] = useMutation(CREATE_NEGOTIATION);

  const cancelAppointment = async (values: Yup.InferType<typeof schema>) => {
    if (!assignment) return;
    try {
      await createNegotiation({
        variables: {
          doc: {
            assignment: assignment.id,
            status: AssignmentStatus.REJECTED,
            message: values.reason,
          },
        },
      });
      refetch?.();
      defaultNotification({ success: 'Appointment cancelled!' });
      closeModal?.();
    } catch (err) {
      console.log('ERROR', err);
      defaultNotification({ failure: 'Something went wrong! Please try again' });
    }
  };

  const { ReactHookForm } = useYupForm({
    schema,
  });

  return (
    <div>
      <ReactHookForm onSubmit={cancelAppointment}>
        <InputComponent
          name='reason'
          type={INPUT_TYPE.TEXT_AREA}
          label='Reason for cancelling the appointment'
          labelType={LABEL_TYPE.above}
        />
        <ConfirmButton width='auto' htmlType='submit'>
          Cancel Appointment
        </ConfirmButton>
      </ReactHookForm>
    </div>
  );
};
export default CancelAppointmentForm;
