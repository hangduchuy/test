/* eslint-disable complexity */
import { Avatar, Divider, Empty } from 'antd';
import classNames from 'classnames';
import CircularProgress from 'components/CircularProgress';
import { ConfirmButton } from 'components/common/DefaultFormButton';
import { ErrorContainerStyled } from 'components/common/Input/new/styled';
import NoSignatoryFoundSuggestion from 'components/common/NoSignatoryFoundSuggestion';
import Portal from 'components/common/Portal';
import SearchBar from 'components/common/SearchBar';
import { useLazyGetSingleSignatory } from 'hooks/apollo/queries/Users/useGetSingleUser';
import React, { useEffect, useMemo, useState } from 'react';
import SweetAlert from 'react-bootstrap-sweetalert';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import TransactionWizardAction from 'redux/transaction-wizard/transaction-wizard.action';
import TransactionWizardSelectors from 'redux/transaction-wizard/transaction-wizard.selectors';
import type { ReduxSignatory, TransactionWizardArrayElement } from 'redux/transaction-wizard/types';
import { getFormattedSignatoryInfo, validateEmail } from 'utils';

import DataRow from '../DataRow';
import { getCommonAlertProps } from '../helper2';
import type { ITransactionFormProps } from '../types';
import AddedSignatoryList from './AddedSignatoryList';
import RightButtons from './RightButtons';
import SignatoryInfoForm from './SignatoryInfoForm';

const SignatoriesFormWizard: React.FC<ITransactionFormProps> = ({
  onClickNext,
  isActive,
  btnContainerQuerySelector,
  buttonLabel,
}) => {
  const [sigForDelete, setSigForDelete] = useState<ReduxSignatory>();
  const [finalSearchEmail, setFinalSearchEmail] = useState('');
  const [searchEmail, setSearchEmail] = useState('');
  const [searchBarErrorMessage, setSearchBarErrorMessage] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [canShowSuggestion, setCanShowSuggestion] = useState(false);
  const [suppressRowEdit, setSuppressRowEdit] = useState(false);

  const { t } = useTranslation();
  const dispatch = useDispatch();

  const { reduxSignatories, dbSelectedSignatories } = useSelector(TransactionWizardSelectors.getStep2);

  const [fetchSignatory, { data: foundSignatoryData, loading: isFindingSignatoryData }] = useLazyGetSingleSignatory({
    fetchPolicy: 'network-only',
  });

  const selectedSignatories = useMemo(() => {
    const selectedReduxSignatories = reduxSignatories.filter((signatory) => signatory.isSelected);
    return [...selectedReduxSignatories, ...dbSelectedSignatories];
  }, [reduxSignatories, dbSelectedSignatories]);

  type SignatorySearchResult =
    | TransactionWizardArrayElement<'step2', 'reduxSignatories'>
    | TransactionWizardArrayElement<'step2', 'dbSelectedSignatories'>
    | undefined;

  const [signatorySearchResult, setSignatorySearchResult] = useState<SignatorySearchResult>();
  useEffect(() => {
    if (!finalSearchEmail) return;

    let foundSignatory: SignatorySearchResult;
    if (foundSignatoryData?.findOneSignatory) {
      foundSignatory = foundSignatoryData?.findOneSignatory;
    } else {
      foundSignatory = reduxSignatories.find((signatory) => signatory.email === finalSearchEmail);
    }
    setSignatorySearchResult(foundSignatory);
  }, [reduxSignatories, foundSignatoryData, finalSearchEmail]);

  useEffect(() => {
    setSigForDelete(undefined);
  }, [reduxSignatories, setSigForDelete]);

  const handleRemoveSignatory = () => {
    if (sigForDelete) {
      dispatch(TransactionWizardAction.removeStepElement('step2', sigForDelete));
    }
  };

  const handleClickNext = () => {
    const hasUnsavedChanges = reduxSignatories?.some((signatory) => !!signatory.isEditing) || showAddForm;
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
        step2: {
          dbSelectedSignatories,
          reduxSignatories: reduxSignatories.map((sig) => ({
            ...sig,
            isEditing: false,
          })),
        },
      }),
    );
    setShowAddForm(false);
    onClickNext?.();
  };

  // Keep this in case requirements change in the future

  // const handleDiscardChangesAndNext = () => {
  //   setDiscardChangesModalVisible(false);
  //   const newReduxSignatories = reduxSignatories?.map((signatory) => ({
  //     ...signatory,
  //     isEditing: false,
  //   }));

  //   dispatch(
  //     TransactionWizardAction.setStepData({
  //       step2: {
  //         reduxSignatories: newReduxSignatories,
  //         dbSelectedSignatories,
  //       },
  //     }),
  //   );
  //   setShowAddForm(false);

  //   onClickNext?.();
  // };

  const hasSignatoryBeingEdited = useMemo(
    () => reduxSignatories?.some((signatory) => signatory.isEditing),
    [reduxSignatories],
  );

  const handleSelectDone = () => {
    setSignatorySearchResult(undefined);
    setFinalSearchEmail('');
    setSearchEmail('');
    setCanShowSuggestion(false);
  };

  const { avatarSrc, formattedEmail, formattedPhone, fullName } = getFormattedSignatoryInfo(signatorySearchResult);
  let rightButtons: JSX.Element | undefined;
  if (signatorySearchResult) {
    rightButtons = (
      <RightButtons
        onClickEdit={() => {
          setSuppressRowEdit(true);
        }}
        onSelectDone={handleSelectDone}
        setSigForDelete={setSigForDelete}
        signatory={signatorySearchResult}
        disableEdit={showAddForm || hasSignatoryBeingEdited}
      />
    );
  }
  const searchResultRowVisible =
    signatorySearchResult && !(signatorySearchResult as ReduxSignatory).isEditing && !isFindingSignatoryData;

  const editSignatoryFormVisible =
    signatorySearchResult &&
    (signatorySearchResult as ReduxSignatory).isEditing &&
    !isFindingSignatoryData &&
    suppressRowEdit;

  const suggestionVisible = !isFindingSignatoryData && !signatorySearchResult && !showAddForm && canShowSuggestion;

  const handleSearchConfirm = (email: string) => {
    if (email === '') {
      setSearchBarErrorMessage('Required');
      return;
    }
    if (!validateEmail(email)) {
      setSearchBarErrorMessage('Invalid email');
      return;
    }

    setShowAddForm(false);
    setCanShowSuggestion(true);
    setSearchBarErrorMessage('');
    setFinalSearchEmail(email);
    fetchSignatory({
      variables: {
        email,
      },
    });
  };

  return (
    <div className='last-fill-remaining-space'>
      <div className='mb-6'>
        <SearchBar
          onChange={setSearchEmail}
          value={searchEmail}
          placeholder='Search by email...'
          onSearchConfirm={handleSearchConfirm}
        />
        {searchBarErrorMessage && (
          <div className='input-error' style={{ marginTop: 8, marginBottom: 12 }}>
            <ErrorContainerStyled>{searchBarErrorMessage}</ErrorContainerStyled>
          </div>
        )}
      </div>

      {(isFindingSignatoryData || searchResultRowVisible) && <p className='text-base'>Search result</p>}
      {isFindingSignatoryData && (
        <div>
          <CircularProgress />
        </div>
      )}
      {searchResultRowVisible && (
        <DataRow
          hasBorderTop={false}
          mainText={fullName}
          subText1={formattedEmail}
          subText2={formattedPhone}
          avatar={<Avatar src={avatarSrc} />}
          rightButtons={rightButtons}
        />
      )}

      {editSignatoryFormVisible && (
        <SignatoryInfoForm
          setShowAddForm={setShowAddForm}
          editData={signatorySearchResult as TransactionWizardArrayElement<'step2', 'reduxSignatories'>}
          onDone={() => {
            setCanShowSuggestion(false);
          }}
        />
      )}

      {suggestionVisible && (
        <NoSignatoryFoundSuggestion
          onYesClick={() => {
            setShowAddForm(true);
          }}
          onNoClick={() => setCanShowSuggestion(false)}
        />
      )}

      {showAddForm && (
        <div>
          <SignatoryInfoForm
            lockedEmail={finalSearchEmail}
            setShowAddForm={setShowAddForm}
            onDone={() => {
              setFinalSearchEmail('');
              setSearchEmail('');
              setCanShowSuggestion(false);
            }}
          />
        </div>
      )}

      <>
        {searchResultRowVisible && <Divider className='!mb-8 !mt-6' />}
        <div className='signatory-list mt-4 rounded-xl bg-gray-200'>
          {selectedSignatories.length === 0 && (
            <div className='flex h-32 items-center justify-center'>
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description='No selected signatories' />
            </div>
          )}

          <AddedSignatoryList
            setSigForDelete={setSigForDelete}
            showAddForm={showAddForm}
            setShowAddForm={setShowAddForm}
            signatories={selectedSignatories}
            hasSignatoryBeingEdited={hasSignatoryBeingEdited}
            suppressRowEdit={suppressRowEdit}
            setSuppressRowEdit={setSuppressRowEdit}
          />
        </div>
      </>
      <Portal containerQuerySelector={btnContainerQuerySelector}>
        <ConfirmButton
          disabled={false}
          className={classNames({ 'gx-d-none': !isActive })}
          onClick={handleClickNext}
          htmlType='submit'>
          {buttonLabel}
        </ConfirmButton>
      </Portal>

      <SweetAlert
        show={!!sigForDelete}
        onCancel={() => setSigForDelete(undefined)}
        onConfirm={handleRemoveSignatory}
        {...getCommonAlertProps(t)}
      />

      {/* Keep this in case requirements change in the future */}

      {/* <SweetAlert
        show={discardChangesModalVisible}
        warning
        title={t('transactionWizard.signatories.unsavedChangesTitle')}
        confirmBtnText='Confirm'
        onConfirm={handleDiscardChangesAndNext}
        onCancel={() => setDiscardChangesModalVisible(false)}
        showCancel
        reverseButtons>
        {t('transactionWizard.signatories.unsavedChangesBody)}
      </SweetAlert> */}
    </div>
  );
};

export default React.memo(SignatoriesFormWizard);
