import { FileTextOutlined } from '@ant-design/icons';
import classNames from 'classnames';
import { AnimatePresence } from 'framer-motion';
import type { Dispatch } from 'react';
import React from 'react';
import type { IStep3Data, ReduxDocument } from 'redux/transaction-wizard/types';
import { formatFileSize } from 'utils';

import DataRow from '../DataRow';
import AddDocumentForm from './AddDocumentForm';
import RightButtons from './RightButtons';

type IAddedDocumentListProps = {
  addedDocuments: IStep3Data['reduxDocuments'];
  setDocForDelete: Dispatch<React.SetStateAction<ReduxDocument | undefined>>;
  showAddForm: boolean;
  setShowAddForm: Dispatch<React.SetStateAction<boolean>>;
  hasDocumentBeingEdited: boolean;
};

const AddedDocumentList: React.FC<IAddedDocumentListProps> = ({
  addedDocuments,
  setDocForDelete,
  setShowAddForm,
  showAddForm,
  hasDocumentBeingEdited,
}) => (
  <AnimatePresence initial={false}>
    {addedDocuments?.map((document, index) =>
      document.isEditing ? (
        <div
          key={document.tempId}
          className={classNames({
            'border-gray-border border-t': index !== 0,
          })}>
          <AddDocumentForm setShowAddForm={setShowAddForm} editData={document} />
        </div>
      ) : (
        <DataRow
          key={document.tempId}
          mainText={document.files[0].name}
          subText1={document.details.notes || ''}
          subText2={formatFileSize(document.files[0].size)}
          avatar={<FileTextOutlined style={{ fontSize: 35 }} />}
          rightButtons={
            <RightButtons
              document={document}
              setDocForDelete={setDocForDelete}
              disableEdit={showAddForm || hasDocumentBeingEdited}
            />
          }
        />
      ),
    )}
  </AnimatePresence>
);

export default AddedDocumentList;
