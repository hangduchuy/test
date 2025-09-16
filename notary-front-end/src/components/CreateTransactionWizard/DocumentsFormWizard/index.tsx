import classNames from 'classnames';
import { ConfirmButton } from 'components/common/DefaultFormButton';
import Portal from 'components/common/Portal';
import React, { useEffect, useMemo, useState } from 'react';
import SweetAlert from 'react-bootstrap-sweetalert';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import TransactionWizardAction from 'redux/transaction-wizard/transaction-wizard.action';
import TransactionWizardSelectors from 'redux/transaction-wizard/transaction-wizard.selectors';
import type { ReduxDocument } from 'redux/transaction-wizard/types';

import AddRowButton from '../AddRowButton';
import { getCommonAlertProps } from '../helper2';
import type { ITransactionFormProps } from '../types';
import AddDocumentForm from './AddDocumentForm';
import AddedDocumentList from './AddedDocumentList';

const DocumentsFormWizard: React.FC<ITransactionFormProps> = ({
  onClickNext,
  isActive,
  btnContainerQuerySelector,
  buttonLabel,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [docForDelete, setDocForDelete] = useState<ReduxDocument>();

  const { reduxDocuments } = useSelector(TransactionWizardSelectors.getStep3);
  const dispatch = useDispatch();
  const { t } = useTranslation();

  const handleRemoveDocument = () => {
    if (docForDelete) {
      dispatch(TransactionWizardAction.removeStepElement('step3', docForDelete));
    }
  };

  useEffect(() => {
    setDocForDelete(undefined);
  }, [reduxDocuments, setDocForDelete]);

  const hasDocumentBeingEdited = useMemo(
    () => reduxDocuments?.some((document) => document.isEditing),
    [reduxDocuments],
  );

  const handleClickNext = () => {
    const hasUnsavedChanges = reduxDocuments?.some((document) => !!document.isEditing) || showAddForm;
    if (hasUnsavedChanges) {
      onClickNext?.({
        step2: {
          hasUnsavedChanges,
        },
      });
      return;
    }

    dispatch(
      TransactionWizardAction.setStepData({
        step3: {
          reduxDocuments: reduxDocuments.map((doc) => ({
            ...doc,
            isEditing: false,
          })),
        },
      }),
    );
    setShowAddForm(false);
    onClickNext?.();
  };

  return (
    <div className='last-fill-remaining-space'>
      <div className='document-list'>
        {!showAddForm ? (
          <AddRowButton onClick={() => setShowAddForm(true)} buttonText='Add Document' shape='square' />
        ) : (
          <AddDocumentForm setShowAddForm={setShowAddForm} />
        )}
        <AddedDocumentList
          addedDocuments={reduxDocuments}
          setDocForDelete={setDocForDelete}
          showAddForm={showAddForm}
          setShowAddForm={setShowAddForm}
          hasDocumentBeingEdited={hasDocumentBeingEdited}
        />

        <SweetAlert
          show={!!docForDelete}
          onCancel={() => setDocForDelete(undefined)}
          onConfirm={handleRemoveDocument}
          {...getCommonAlertProps(t)}
        />
      </div>
      <Portal containerQuerySelector={btnContainerQuerySelector}>
        <ConfirmButton
          disabled={false}
          className={classNames({ 'gx-d-none': !isActive })}
          onClick={handleClickNext}
          htmlType='submit'>
          {buttonLabel}
        </ConfirmButton>
      </Portal>
    </div>
  );
};

export default React.memo(DocumentsFormWizard);
