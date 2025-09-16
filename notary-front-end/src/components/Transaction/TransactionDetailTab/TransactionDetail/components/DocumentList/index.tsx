import { FileTextOutlined } from '@ant-design/icons';
import { List, Skeleton, Tooltip } from 'antd';
import IconComponent from 'components/common/IconComponent';
import LinkedDocument from 'components/common/LinkedDocument';
import Spinner from 'components/Spinner';
import { EditIcon } from 'components/SvgIcons';
import { AddIcon } from 'components/SvgIcons/AddIcon';
import React, { useState } from 'react';
import SweetAlert from 'react-bootstrap-sweetalert';
import { useTranslation } from 'react-i18next';
import type { GeneralFunction } from 'types/common';
import type { IDocument, IFile } from 'types/file';
import { formatFileSize, shortenString } from 'utils';

import SectionHeader from '../SectionHeader';

const DocumentList: React.FC<{
  document?: IDocument<IFile>;
  isAllowAction?: boolean;
  onAddDocumentClick?: GeneralFunction;
  onEditDocumentClick?: GeneralFunction;
  handleDeleteFileClick?: (file?: IFile, callback?: GeneralFunction) => void;
}> = ({ document, isAllowAction, onAddDocumentClick, handleDeleteFileClick, onEditDocumentClick }) => {
  const [selectedFile, setSelectedFile] = useState<IFile>();
  const [deleteLoading, setDeleteLoading] = useState<boolean>();

  const { t } = useTranslation();
  const documentFiles = document?.files || [];

  const onDeleteFileConfirm = () => {
    setDeleteLoading(true);
    handleDeleteFileClick?.(selectedFile, () => {
      setSelectedFile(undefined);
      setDeleteLoading(false);
    });
  };
  return (
    <>
      {isAllowAction && (
        <SweetAlert
          show={!!selectedFile}
          error
          title={t('appModule.deleteRecordTitle')}
          disabled={deleteLoading}
          confirmBtnStyle={{ width: 72 }}
          confirmBtnText={<span>{deleteLoading ? <Spinner /> : t('appModule.delete')}</span>}
          onConfirm={onDeleteFileConfirm}
          onCancel={() => {
            setSelectedFile(undefined);
          }}
          showCancel
          reverseButtons>
          {t('appModule.deleteRecordBody')}
        </SweetAlert>
      )}
      <>
        <SectionHeader
          title='Documents'
          count={documentFiles.length}
          explain={t('question:document')}
          onRightIconClick={() => {
            onAddDocumentClick?.();
          }}
          rightIcon={<AddIcon size={18} color='#038fde' className='md:mr-4' />}
          isAllowAction={isAllowAction}
          className='transaction-detail-header justify-between'
        />
        <div className='my-2 flex flex-1 shrink-0 flex-col gap-4 overflow-y-auto'>
          <List
            itemLayout='horizontal'
            dataSource={documentFiles}
            renderItem={(file) => (
              <List.Item>
                <Skeleton avatar title={false} loading={false} active>
                  <div className='flex w-full items-center justify-between gap-2 md:mr-4'>
                    <div className='flex flex-1 items-center '>
                      <div className='pr-2'>
                        <FileTextOutlined style={{ fontSize: 40 }} />
                      </div>
                      <div className='flex flex-col'>
                        <div className='flex items-center'>
                          <LinkedDocument id={file.id} name={shortenString(file.details?.description, 15) || ''} />
                        </div>
                        <Tooltip title={file.details?.notes} placement='left'>
                          <span className='!line-clamp-1 cursor-default'>{file.details?.notes}</span>
                        </Tooltip>
                        <span>{formatFileSize(file.size)}</span>
                      </div>
                    </div>
                    {isAllowAction && (
                      <div className='flex gap-3'>
                        <Tooltip title='Edit document'>
                          <button
                            onClick={() => {
                              onEditDocumentClick?.(file);
                            }}>
                            <EditIcon color='#8187B9' size={18} className='w-4 cursor-pointer hover:opacity-70' />
                          </button>
                        </Tooltip>
                        <Tooltip title='Delete document'>
                          <IconComponent
                            color='#ff4747'
                            name='trash'
                            className='w-4 cursor-pointer hover:opacity-70'
                            onClick={() => {
                              setSelectedFile?.(file);
                            }}
                          />
                        </Tooltip>
                      </div>
                    )}
                  </div>
                </Skeleton>
              </List.Item>
            )}
          />
        </div>
      </>
    </>
  );
};

export default React.memo(DocumentList);
