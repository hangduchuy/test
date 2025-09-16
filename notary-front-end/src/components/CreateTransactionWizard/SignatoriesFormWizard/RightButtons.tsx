import ButtonWithSpinner from 'components/common/ButtonWithSpinner';
import type { Dispatch, SetStateAction } from 'react';
import React, { useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { checkIsPayloadReduxSignatory } from 'redux/transaction-wizard/helpers';
import TransactionWizardAction from 'redux/transaction-wizard/transaction-wizard.action';
import TransactionWizardSelectors from 'redux/transaction-wizard/transaction-wizard.selectors';
import type { ReduxSignatory, TransactionWizardArrayElement } from 'redux/transaction-wizard/types';
import type { GeneralFunction } from 'types/common';

import type { ICompactSignatory } from '../types';

type RightButtonsProps = {
  setSigForDelete: Dispatch<SetStateAction<ReduxSignatory | undefined>>;
  signatory: ReduxSignatory | ICompactSignatory;
  disableEdit?: boolean;
  disableDelete?: boolean;
  onClickEdit?: GeneralFunction;
  onSelectDone?: GeneralFunction;
};

const RightButtons: React.FC<RightButtonsProps> = ({
  setSigForDelete,
  signatory,
  disableDelete,
  disableEdit,
  onClickEdit,
  onSelectDone: onClickSelect,
}) => {
  const dispatch = useDispatch();
  const { reduxSignatories, dbSelectedSignatories } = useSelector(TransactionWizardSelectors.getStep2);
  const isSelected = useMemo(
    () =>
      dbSelectedSignatories.includes(signatory as any) ||
      reduxSignatories.some((element) => element.email === signatory.email && element.isSelected),
    [reduxSignatories, dbSelectedSignatories, signatory],
  );
  const isReduxSignatory = checkIsPayloadReduxSignatory(signatory);

  const handleEditSignatoryRequest = (signatoryPayload: TransactionWizardArrayElement<'step2', 'reduxSignatories'>) => {
    dispatch(
      TransactionWizardAction.editStepElement('step2', {
        ...signatoryPayload,
        isEditing: true,
      }),
    );
  };

  return (
    <div className='flex items-center gap-2'>
      <ButtonWithSpinner
        className='!m-0'
        color='#fa8c15'
        buttonType='text'
        width='auto'
        onClick={() => {
          if (isSelected) {
            if (isReduxSignatory) {
              dispatch(
                TransactionWizardAction.editStepElement('step2', {
                  ...signatory,
                  isSelected: false,
                }),
              );
            } else {
              dispatch(TransactionWizardAction.removeStepElement('step2', signatory));
            }
          } else {
            if (isReduxSignatory) {
              dispatch(
                TransactionWizardAction.editStepElement('step2', {
                  ...signatory,
                  isSelected: true,
                }),
              );
            } else {
              dispatch(TransactionWizardAction.addStepElement('step2', signatory));
            }
            onClickSelect?.();
          }
        }}>
        {isSelected ? 'Deselect' : 'Select'}
      </ButtonWithSpinner>

      {isReduxSignatory && (
        <>
          <ButtonWithSpinner
            disabled={disableEdit}
            className='!m-0'
            color='#038fde'
            width='auto'
            buttonType='text'
            onClick={() => {
              onClickEdit?.();

              handleEditSignatoryRequest(signatory);
            }}>
            Edit
          </ButtonWithSpinner>
          <ButtonWithSpinner
            className='!m-0'
            color='#E41E4D'
            width='auto'
            buttonType='text'
            disabled={disableDelete}
            onClick={() => setSigForDelete(signatory)}>
            Delete
          </ButtonWithSpinner>
        </>
      )}
    </div>
  );
};

export default RightButtons;
