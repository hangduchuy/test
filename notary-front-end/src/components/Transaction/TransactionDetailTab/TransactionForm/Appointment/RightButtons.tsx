import ButtonWithSpinner from 'components/common/ButtonWithSpinner';
import type { ICompactSignatory } from 'components/CreateTransactionWizard/types';
import React, { useMemo } from 'react';
import type { GeneralFunction } from 'types/common';

type RightButtonsProps = {
  signatory: ICompactSignatory;
  assignedSignatoryId: string[];
  handleAssignSignatory: (signatory: ICompactSignatory) => void;
  handleRemoveSignatory: (signatory: ICompactSignatory) => void;
  onSelectDone: GeneralFunction;
};

const RightButtons: React.FC<RightButtonsProps> = ({
  signatory,
  assignedSignatoryId,
  handleAssignSignatory,
  handleRemoveSignatory,
  onSelectDone,
}) => {
  const isSelected = useMemo(() => assignedSignatoryId.includes(signatory.id), [assignedSignatoryId, signatory.id]);

  return (
    <div className='flex items-center gap-2'>
      <ButtonWithSpinner
        className='!m-0'
        color='#fa8c15'
        buttonType='text'
        width='auto'
        onClick={() => {
          if (isSelected) {
            handleRemoveSignatory(signatory);
          } else {
            handleAssignSignatory(signatory);
            onSelectDone();
          }
        }}>
        {isSelected ? 'Deselect' : 'Select'}
      </ButtonWithSpinner>
    </div>
  );
};

export default RightButtons;
