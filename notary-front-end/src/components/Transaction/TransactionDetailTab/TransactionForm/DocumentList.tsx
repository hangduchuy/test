import { FileTextOutlined } from '@ant-design/icons';
import { Empty, Tooltip } from 'antd';
import type { ColumnsType } from 'antd/lib/table';
import { EmptyDataContainerStyled } from 'components/common/EmptyData';
import IconComponent from 'components/common/IconComponent';
import LinkedDocument from 'components/common/LinkedDocument';
import Spinner from 'components/Spinner';
import { EditIcon } from 'components/SvgIcons';
import Table from 'components/Table';
import React, { useMemo, useState } from 'react';
import SweetAlert from 'react-bootstrap-sweetalert';
import { useTranslation } from 'react-i18next';
import type { GeneralFunction } from 'types/common';
import type { IFile } from 'types/file';
import type { DataEntity } from 'types/table';
import { MobileTableType } from 'types/table';
import { formatFileSize } from 'utils';

import { TextOnlyButtonStyled } from '../../styled';

interface IDocumentList {
  onEditFileClick?: GeneralFunction;
  onDeleteFileClick?: GeneralFunction;
  files?: IFile[];
}
const dataMapper = (file: IFile) => ({
  key: file.id,
  description: file.details?.description || 'No description',
  notes: file.details?.notes || '-',
  size: formatFileSize(file.size),
  delete: file,
  type: file.extension,
  file,
});
const DocumentList: React.FC<IDocumentList> = ({ onDeleteFileClick, files, onEditFileClick }) => {
  const [selectedFile, setSelectedFile] = useState<IFile>();
  const [deleteLoading, setDeleteLoading] = useState<boolean>();

  const { t } = useTranslation();

  const filesLength = files?.length || 0;

  const deSelectFile = () => {
    setSelectedFile(undefined);
  };

  const onDeleteFileConfirm = () => {
    setDeleteLoading(true);
    onDeleteFileClick?.(selectedFile, () => {
      setSelectedFile(undefined);
      setDeleteLoading(false);
    });
  };

  const documentColumns: ColumnsType<any> = [
    {
      title: 'File',
      dataIndex: 'file',
      render: (file: IFile) => (
        <div style={{ display: 'flex', flexDirection: 'row' }}>
          <div style={{ marginRight: 10, display: 'flex', alignItems: 'center' }}>
            <FileTextOutlined style={{ fontSize: 30 }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <LinkedDocument {...file} size={undefined} threshold={30} />
          </div>
        </div>
      ),
      width: '40%',
    },
    {
      title: 'Description',
      dataIndex: 'description',
      width: '10%',
    },
    {
      title: 'Notes',
      dataIndex: 'notes',
      width: '10%',
    },
    {
      title: 'Type',
      dataIndex: 'type',
      width: '10%',
    },
    {
      title: 'Size',
      dataIndex: 'size',
      width: '10%',
    },
    {
      title: '',
      dataIndex: 'delete',
      render: (file: IFile) => (
        <div className='flex'>
          <Tooltip title='Edit document'>
            <button
              onClick={() => {
                onEditFileClick?.(file);
              }}>
              <EditIcon color='#8187B9' size={18} className='w-4 cursor-pointer hover:opacity-70' />
            </button>
          </Tooltip>
          <TextOnlyButtonStyled
            className='gx-ml-2'
            style={{ display: 'flex', flex: 1, justifyContent: 'center' }}
            onClick={() => {
              setSelectedFile(file);
            }}>
            <Tooltip title='Delete document'>
              <IconComponent color='#ff4747' name='trash' />
            </Tooltip>
          </TextOnlyButtonStyled>
        </div>
      ),
      width: '10%',
    },
  ];

  const dataSource = useMemo<DataEntity[] | undefined>(
    () => (dataMapper ? files?.map(dataMapper) : (files as unknown as DataEntity[] | undefined)),
    [dataMapper, files],
  );

  return (
    <>
      <SweetAlert
        show={!!selectedFile}
        error
        title={t('appModule.deleteRecordTitle')}
        disabled={deleteLoading}
        confirmBtnStyle={{ width: 72 }}
        confirmBtnText={<span>{deleteLoading ? <Spinner /> : t('appModule.delete')}</span>}
        onConfirm={onDeleteFileConfirm}
        onCancel={deSelectFile}
        showCancel
        reverseButtons>
        {t('appModule.deleteRecordBody')}
      </SweetAlert>
      {filesLength > 0 ? (
        <Table
          columns={documentColumns}
          dataSource={dataSource}
          mobileDesignType={MobileTableType.RESPONSIVE_TABLE}
          responsiveFullBordered
          widthThreshold={597}
          pagination={false}
          style={{ marginBottom: 50 }}
        />
      ) : (
        <EmptyDataContainerStyled className='empty-data'>
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
        </EmptyDataContainerStyled>
      )}
    </>
  );
};

export default DocumentList;
