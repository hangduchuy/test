import { FileTextOutlined } from '@ant-design/icons';
import { Select } from 'antd';
import type { ColumnsType } from 'antd/lib/table';
import { handleDownloadGenerator } from 'components/common/LinkedDocument';
import Table from 'components/Table';
import ResponsiveMobileTable from 'components/Table/ResponsiveMobileTable';
import { TextOnlyButtonStyled } from 'components/Transaction/styled';
import { FORMAT_DATE_TIME_US_FOR_DISPLAY } from 'constants/days';
import deviceSizes from 'constants/deviceSizes';
import { DocumentFileType, ReturnedDocumentStatus } from 'constants/file';
import { useQueryGetReturnedDocument } from 'hooks/apollo/queries/Appointments/useQueryGetReturnedDocument';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import moment from 'moment';
import React, { useEffect, useMemo, useState } from 'react';
import type { IAppointment } from 'types/appointments';
import type { GeneralFunction } from 'types/common';
import type { IFile, IFileTableProps } from 'types/file';
import { MobileTableType } from 'types/table';
import { RoleEnum } from 'types/user';
import { formatFileSize, getEncryptedFilesLinks, getMaxValueOfNumberArray } from 'utils';

import DocumentStatusComponent from './DocumentStatus';
import PreviewLinkedDocument from './LinkedPreviewDocument';
import PreviewModal from './PreviewModal';
import RejectModal from './RejectModal';
import { ThumbnailContainer, ThumbnailImage } from './styled';
import { DocumentActionModal } from './types';

const ReturnedDocument: React.FC<{ appointment: IAppointment; isMobileStyle?: boolean }> = ({
  appointment,
  isMobileStyle,
}) => {
  const [returnedDocumentVersion, setReturnedDocumentVersion] = useState<number>();
  const [activeModal, setActiveModal] = useState<'accept' | 'reject' | undefined>(undefined);
  const [previewModalVisible, setPreviewModalVisible] = useState(false);
  const { role } = useCurrentLoggedInUser();
  const {
    data: responseReturnDocument,
    loading,
    refetch: refetchReturnedDocuments,
  } = useQueryGetReturnedDocument({
    variables: {
      appointmentId: appointment.id,
      version: returnedDocumentVersion,
    },
  });
  const returnedDocument = responseReturnDocument?.findOneReturnedDocument;
  const docId = returnedDocument?.file.id;
  const docName = returnedDocument?.file.name;

  const [docViewUrl, setDocViewUrl] = useState('');

  useEffect(() => {
    if (!docId) return;

    getEncryptedFilesLinks(docId, docName, DocumentFileType.RETURNED_DOCUMENT).then((urls) => {
      setDocViewUrl(urls.viewUrl);
    });
  }, [returnedDocument]);

  const maxVersion = useMemo(
    () =>
      returnedDocument?.allVersion && returnedDocument.allVersion.length > 0
        ? getMaxValueOfNumberArray(returnedDocument.allVersion)
        : undefined,
    [returnedDocument],
  );

  const handleVersionChange = (version?: number) => {
    setReturnedDocumentVersion(version || 0);
  };

  const filesTableColumn: ColumnsType<IFileTableProps> = useMemo(() => {
    const clientAction =
      role !== RoleEnum.NOTARY
        ? [
            {
              dataIndex: 'action',
              title: 'Action',
              render: (
                _: any,
                {
                  clickRejectHandler,
                  clickAcceptHandler,
                }: { clickRejectHandler: GeneralFunction; clickAcceptHandler: GeneralFunction },
              ) =>
                returnedDocument?.status === ReturnedDocumentStatus.SCANNED ? (
                  <div className='flex gap-2'>
                    <TextOnlyButtonStyled
                      $color='#51a351'
                      onClick={(e) => {
                        e?.stopPropagation?.();
                        clickAcceptHandler();
                      }}>
                      Accept
                    </TextOnlyButtonStyled>
                    <TextOnlyButtonStyled
                      $color='#fb565e'
                      onClick={(e) => {
                        e?.stopPropagation?.();
                        clickRejectHandler();
                      }}>
                      Reject
                    </TextOnlyButtonStyled>
                  </div>
                ) : (
                  <div style={{ paddingTop: '2%' }}>
                    <DocumentStatusComponent status={returnedDocument?.status || ReturnedDocumentStatus.REJECTED} />
                  </div>
                ),
              width: '20%',
            },
          ]
        : [{}];
    return [
      {
        dataIndex: 'name',
        title: 'File',
        render: (name: string, file: Partial<IFile>) => {
          const isImage = file.type?.includes('image') || false;
          return (
            <div className='flex'>
              <div className='mr-3 flex items-center'>
                <ThumbnailContainer
                  onClick={() => {
                    setPreviewModalVisible(true);
                  }}
                  style={{ cursor: 'pointer' }}>
                  {isImage ? (
                    <ThumbnailImage src={docViewUrl} alt={file.name} draggable='false' />
                  ) : (
                    <FileTextOutlined style={{ fontSize: 35 }} />
                  )}
                </ThumbnailContainer>
              </div>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                {/* <LinkedDocument
                {...file}
                id={file.id || ''}
                size={undefined}
                documentType={DocumentFileType.RETURNED_DOCUMENT}
              /> */}
                <PreviewLinkedDocument
                  {...file}
                  size={undefined}
                  threshold={80}
                  clickViewHandler={() => setPreviewModalVisible(true)}
                  clickDownloadHandler={handleDownloadGenerator({
                    id: returnedDocument?.file.id ?? '',
                    name: returnedDocument?.file.name,
                    documentType: DocumentFileType.RETURNED_DOCUMENT,
                  })}
                />
              </div>
            </div>
          );
        },
        width: '20%',
      },
      {
        dataIndex: 'createdAt',
        title: 'Uploaded at',
        render: (createdAt: string) => <div>{moment(createdAt).format(FORMAT_DATE_TIME_US_FOR_DISPLAY)}</div>,
        width: '10%',
      },
      {
        dataIndex: 'type',
        title: 'Type',
        width: '10%',
      },
      {
        dataIndex: 'sizeAsKb',
        title: 'Size',
        width: '10%',
      },
      {
        dataIndex: 'statusUpdatedAt',
        title: 'Status updated at',
        width: '10%',
        render: (updatedAt: Date) => <div>{moment(updatedAt).format(FORMAT_DATE_TIME_US_FOR_DISPLAY)}</div>,
      },
      {
        ...(returnedDocument?.allVersion &&
          returnedDocument.allVersion?.length > 0 && {
            dataIndex: 'allVersion',
            title: 'Version',
            width: '10%',
            render: (allVersion: number[]) => {
              const LATEST = 'Latest';
              return (
                <Select
                  onChange={handleVersionChange}
                  onClick={(e) => e?.stopPropagation()}
                  size='small'
                  disabled={allVersion.length <= 1}
                  defaultValue={maxVersion}
                  value={returnedDocumentVersion}
                  dropdownMatchSelectWidth={120}
                  options={allVersion.map((version) => ({
                    label: version === maxVersion ? ` ${maxVersion} (${LATEST}) ` : version,
                    value: version,
                  }))}
                />
              );
            },
          }),
      },
      {
        dataIndex: 'status',
        title: 'Status',
        width: '10%',
        render: (status: ReturnedDocumentStatus) => (
          <div style={{ paddingTop: '2%' }}>
            <DocumentStatusComponent status={status} />
          </div>
        ),
      },
      ...clientAction,
    ];
  }, [returnedDocumentVersion, returnedDocument, docViewUrl]);

  const files = returnedDocument
    ? [
        {
          ...returnedDocument.file,
          key: returnedDocument.file?.id || '',
          sizeAsKb: formatFileSize(returnedDocument.file?.size),
          status: returnedDocument.status,
          allVersion: returnedDocument.allVersion || [],
          statusUpdatedAt: returnedDocument.statusUpdatedAt,
          clickAcceptHandler: () => {
            setActiveModal(DocumentActionModal.ACCEPT);
          },
          clickRejectHandler: () => {
            setActiveModal(DocumentActionModal.REJECT);
          },
        },
      ]
    : [];

  const appointmentTitle = `Appointment ${appointment.description} - ${moment(appointment.date).format(
    FORMAT_DATE_TIME_US_FOR_DISPLAY,
  )}`;
  return (
    <>
      <PreviewModal
        visible={previewModalVisible}
        closeHandler={() => {
          setPreviewModalVisible(false);
        }}
        baseTitle={`${appointmentTitle}`}
        returnedDocument={returnedDocument}
      />
      <RejectModal
        modalType={activeModal}
        closeHandler={() => setActiveModal(undefined)}
        returnedDocument={returnedDocument}
        appointment={appointment}
        callbackOnSuccess={refetchReturnedDocuments}
      />
      {isMobileStyle ? (
        <ResponsiveMobileTable
          mobileDesignType={MobileTableType.RESPONSIVE_TABLE}
          widthThreshold={deviceSizes.numbers.sm}
          dataSource={files}
          columns={filesTableColumn}
          pagination={false}
          loading={loading}
          onRow={() => ({
            onClick: () => {
              setPreviewModalVisible(true);
            },
          })}
        />
      ) : (
        <Table
          mobileDesignType={MobileTableType.RESPONSIVE_TABLE}
          widthThreshold={deviceSizes.numbers.sm}
          dataSource={files}
          columns={filesTableColumn}
          pagination={false}
          loading={loading}
          onRow={() => ({
            onClick: () => {
              setPreviewModalVisible(true);
            },
          })}
        />
      )}
    </>
  );
};

export default ReturnedDocument;
