import { Avatar } from 'antd';
import classNames from 'classnames';
import { AnimatePresence } from 'framer-motion';
import get from 'lodash/get';
import type { Dispatch, SetStateAction } from 'react';
import React from 'react';
import { formatPhoneNumber } from 'react-phone-number-input';
import { checkIsPayloadReduxSignatory } from 'redux/transaction-wizard/helpers';
import type { ReduxSignatory } from 'redux/transaction-wizard/types';
import type { IUser } from 'types/user';
import { fastGetDefaultAvatarUrl, getDefaultAvatarUrl, getFullName, truncateLongString } from 'utils';

import DataRow from '../DataRow';
import type { ICompactSignatory } from '../types';
import RightButtons from './RightButtons';
import SignatoryInfoForm from './SignatoryInfoForm';

type AddedSignatoryListProps = {
  setSigForDelete: Dispatch<SetStateAction<ReduxSignatory | undefined>>;
  showAddForm: boolean;
  setShowAddForm: Dispatch<SetStateAction<boolean>>;
  signatories: (ReduxSignatory | ICompactSignatory)[];
  hasSignatoryBeingEdited: boolean;
  suppressRowEdit: boolean;
  setSuppressRowEdit: Dispatch<SetStateAction<boolean>>;
};
const AddedSignatoryList: React.FC<AddedSignatoryListProps> = ({
  setSigForDelete,
  setShowAddForm,
  showAddForm,
  signatories,
  hasSignatoryBeingEdited,
  suppressRowEdit,
  setSuppressRowEdit,
}) => {
  return (
    <AnimatePresence initial={false}>
      {signatories.map((signatory, index) => {
        const isReduxSignatory = checkIsPayloadReduxSignatory(signatory);
        const fullName = getFullName(signatory);
        const phone = get(signatory, ['contacts', '0', 'number'], (signatory as ReduxSignatory).phone);
        const formattedPhone = formatPhoneNumber(phone);
        const formattedEmail = truncateLongString(signatory?.email || '', 30, true);
        const avatarSrc = isReduxSignatory
          ? getDefaultAvatarUrl(getFullName(signatory))
          : fastGetDefaultAvatarUrl(signatory as IUser);
        const rightButtons = (
          <RightButtons
            setSigForDelete={setSigForDelete}
            signatory={signatory}
            disableEdit={showAddForm || hasSignatoryBeingEdited}
            onClickEdit={() => {
              setSuppressRowEdit(false);
            }}
          />
        );

        return (
          <div key={signatory.email}>
            {isReduxSignatory && signatory.isEditing && !suppressRowEdit ? (
              <div
                className={classNames({
                  'border-gray-border border-t': index !== 0,
                })}>
                <SignatoryInfoForm setShowAddForm={setShowAddForm} editData={signatory} />
              </div>
            ) : (
              <DataRow
                hasBorderTop={index !== 0}
                mainText={fullName}
                subText1={formattedEmail}
                subText2={formattedPhone}
                avatar={<Avatar src={avatarSrc} />}
                rightButtons={rightButtons}
              />
            )}
          </div>
        );
      })}
    </AnimatePresence>
  );
};

export default React.memo(AddedSignatoryList);
