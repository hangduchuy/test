import { Avatar, Divider, Empty } from 'antd';
import CircularProgress from 'components/CircularProgress';
import { ErrorContainerStyled } from 'components/common/Input/new/styled';
import NoSignatoryFoundSuggestion from 'components/common/NoSignatoryFoundSuggestion';
import SearchBar from 'components/common/SearchBar';
import DataRow from 'components/CreateTransactionWizard/DataRow';
import type { ICompactSignatory } from 'components/CreateTransactionWizard/types';
import { AnimatePresence } from 'framer-motion';
import { useLazyGetSingleSignatory } from 'hooks/apollo/queries/Users/useGetSingleUser';
import type { Dispatch, SetStateAction } from 'react';
import React, { useEffect, useState } from 'react';
import type { ICommonCallbackPayload } from 'types/common';
import type { IMinimalSignatoryInputProps } from 'types/transaction';
import { createNewSignatory, getFormattedSignatoryInfo, validateEmail } from 'utils';

import RightButtons from './RightButtons';
import SignatoryAction from './SignatoryAction';

const AppointmentSignatoryCreation: React.FC<{
  assignedSignatories: ICompactSignatory[];
  setAssignedSignatories: Dispatch<SetStateAction<ICompactSignatory[]>>;
}> = ({ assignedSignatories, setAssignedSignatories }) => {
  const [showAddForm, setShowAddForm] = React.useState<boolean>(false);

  const handleCreateNewSignatory = (newValue: IMinimalSignatoryInputProps, callbacks: ICommonCallbackPayload) =>
    createNewSignatory(newValue, () => {}, callbacks);

  const handleAssignSignatory = (signatory: ICompactSignatory | undefined) => {
    if (!signatory) return;
    setAssignedSignatories([...assignedSignatories, signatory]);
  };

  const handleRemoveSignatory = (signatory: ICompactSignatory | undefined) => {
    if (!signatory) return;
    setAssignedSignatories(assignedSignatories.filter((id) => id !== signatory));
  };

  const [searchEmail, setSearchEmail] = useState('');
  const [finalSearchEmail, setFinalSearchEmail] = useState('');
  const [searchBarErrorMessage, setSearchBarErrorMessage] = useState('');
  const [canShowSuggestion, setCanShowSuggestion] = useState(false);
  const [signatorySearchResult, setSignatorySearchResult] = useState<ICompactSignatory>();

  const [fetchSignatory, { data: foundSignatoryData, loading: isFindingSignatoryData }] = useLazyGetSingleSignatory({
    fetchPolicy: 'network-only',
  });

  useEffect(() => {
    let foundSignatory: ICompactSignatory | undefined;
    if (foundSignatoryData?.findOneSignatory) {
      foundSignatory = foundSignatoryData?.findOneSignatory;
    }
    setSignatorySearchResult(foundSignatory);
  }, [foundSignatoryData?.findOneSignatory]);

  const {
    avatarSrc: searchAvatarSrc,
    formattedEmail: searchFormattedEmail,
    formattedPhone: searchFormattedPhone,
    fullName: searchFullName,
  } = getFormattedSignatoryInfo(signatorySearchResult);

  const suggestionVisible = !isFindingSignatoryData && !signatorySearchResult && !showAddForm && canShowSuggestion;
  const outsideCircularVisible = isFindingSignatoryData;
  const outsideDataRowVisible = signatorySearchResult && !isFindingSignatoryData;

  const handleSearchConfirm = (email: string) => {
    if (email === '') {
      setSearchBarErrorMessage('Required');
      return;
    }
    if (!validateEmail(email)) {
      setSearchBarErrorMessage('Invalid email');
      return;
    }

    setSearchBarErrorMessage('');
    setCanShowSuggestion(true);
    setFinalSearchEmail(email);
    fetchSignatory({
      variables: {
        email,
      },
    });
  };

  const handleSelectDone = () => {
    setSignatorySearchResult(undefined);
    setFinalSearchEmail('');
    setSearchEmail('');
    setCanShowSuggestion(false);
  };

  let searchRightButtons: JSX.Element | undefined;
  if (signatorySearchResult) {
    searchRightButtons = (
      <RightButtons
        handleAssignSignatory={handleAssignSignatory}
        handleRemoveSignatory={handleRemoveSignatory}
        assignedSignatoryId={assignedSignatories.map((signatory) => signatory.id) || []}
        signatory={signatorySearchResult}
        onSelectDone={handleSelectDone}
      />
    );
  }
  return (
    <>
      <SearchBar
        placeholder='Search by email...'
        onSearchConfirm={handleSearchConfirm}
        onChange={setSearchEmail}
        value={searchEmail}
      />
      {searchBarErrorMessage && (
        <div className='input-error' style={{ marginTop: 8, marginBottom: 12 }}>
          <ErrorContainerStyled>{searchBarErrorMessage}</ErrorContainerStyled>
        </div>
      )}
      <SignatoryAction
        lockedEmail={finalSearchEmail}
        addSignatory={handleCreateNewSignatory}
        showAddForm={showAddForm}
        setShowAddForm={setShowAddForm}
        onDone={async (email) => {
          const result = await fetchSignatory({
            variables: {
              email,
            },
          });
          const createdSignatoryData = result.data?.findOneSignatory;
          handleAssignSignatory(createdSignatoryData);
          setSignatorySearchResult(undefined);
          setShowAddForm(false);
          setCanShowSuggestion(false);
          setSearchEmail('');
        }}
        searchResultSection={
          <div>
            {outsideCircularVisible && <CircularProgress />}
            {signatorySearchResult && !isFindingSignatoryData && (
              <div>
                <p className='text-base'>Search result</p>
                <DataRow
                  hasBorderTop={false}
                  mainText={searchFullName}
                  subText1={searchFormattedEmail}
                  subText2={searchFormattedPhone}
                  avatar={<Avatar src={searchAvatarSrc} />}
                  rightButtons={searchRightButtons}
                />
              </div>
            )}
            {suggestionVisible && (
              <NoSignatoryFoundSuggestion
                onYesClick={() => {
                  setShowAddForm(true);
                }}
                onNoClick={() => setCanShowSuggestion(false)}
              />
            )}
            {(suggestionVisible || outsideCircularVisible || outsideDataRowVisible) && (
              <Divider className='!mb-8 !mt-6' />
            )}
          </div>
        }>
        {assignedSignatories?.length > 0 ? (
          <>
            <div className='signatory-list rounded-xl bg-gray-200'>
              <AnimatePresence initial={false}>
                {assignedSignatories.map((user, index) => {
                  const { avatarSrc, formattedEmail, formattedPhone, fullName } = getFormattedSignatoryInfo(user);
                  const rightButtons = (
                    <RightButtons
                      handleAssignSignatory={handleAssignSignatory}
                      handleRemoveSignatory={handleRemoveSignatory}
                      assignedSignatoryId={assignedSignatories.map((sig) => sig.id) || []}
                      signatory={user}
                      onSelectDone={handleSelectDone}
                    />
                  );
                  return (
                    <DataRow
                      key={user.id}
                      hasBorderTop={index !== 0}
                      mainText={fullName}
                      subText1={formattedEmail}
                      subText2={formattedPhone}
                      avatar={<Avatar src={avatarSrc} />}
                      rightButtons={rightButtons}
                    />
                  );
                })}
              </AnimatePresence>
            </div>
          </>
        ) : (
          <div className='flex h-32 items-center justify-center'>
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description='No selected signatories' />
          </div>
        )}
      </SignatoryAction>
    </>
  );
};

export default React.memo(AppointmentSignatoryCreation);
