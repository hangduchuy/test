import ButtonWithSpinner from 'components/common/ButtonWithSpinner';
import type { Dispatch, SetStateAction } from 'react';
import React from 'react';
import { useDispatch } from 'react-redux';
import TransactionWizardAction from 'redux/transaction-wizard/transaction-wizard.action';
import type { TransactionWizardArrayElement } from 'redux/transaction-wizard/types';

type RightButtonsProps = {
  setDocForDelete: Dispatch<SetStateAction<TransactionWizardArrayElement<'step3', 'reduxDocuments'> | undefined>>;
  document: TransactionWizardArrayElement<'step3', 'reduxDocuments'>;
  disableEdit?: boolean;
  disableDelete?: boolean;
};

const RightButtons: React.FC<RightButtonsProps> = ({
  setDocForDelete: setSigForDelete,
  document,
  disableDelete,
  disableEdit,
}) => {
  const dispatch = useDispatch();

  const handleEditDocumentRequest = (documentPayload: TransactionWizardArrayElement<'step3', 'reduxDocuments'>) => {
    dispatch(
      TransactionWizardAction.editStepElement('step3', {
        ...documentPayload,
        isEditing: true,
      }),
    );
  };

  return (
    <div className='flex items-center gap-2'>
      <div>
        <ButtonWithSpinner
          disabled={disableEdit}
          className='!m-0'
          color='#038fde'
          width='auto'
          buttonType='text'
          onClick={() => {
            handleEditDocumentRequest(document);
          }}>
          Edit
        </ButtonWithSpinner>
        <ButtonWithSpinner
          className='!m-0'
          color='#E41E4D'
          width='auto'
          buttonType='text'
          disabled={disableDelete}
          onClick={() => setSigForDelete(document)}>
          Delete
        </ButtonWithSpinner>
      </div>
    </div>
  );
};

export default RightButtons;
