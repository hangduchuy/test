import { HeartFilled, HeartOutlined } from '@ant-design/icons';
import { Col, notification, Row } from 'antd';
import Avatar from 'antd/lib/avatar/avatar';
import type { ColumnsType } from 'antd/lib/table';
import DefaultModal from 'components/common/DefaultModal';
import SearchBarSuggestion from 'components/common/SearchBarSuggestion';
import NegotiationHistory from 'components/NegotiationHistory';
import NotaryModal from 'components/NotaryModal';
import Table from 'components/Table';
import { useTableGetNotaryForAssignment } from 'hooks/apollo/queries/Transactions/useGetNotaryForAssignment';
import { useQueryGetWishList } from 'hooks/apollo/queries/Users/useGetWishList';
import React, { useCallback, useMemo, useState } from 'react';
import { SearchScopeEnum } from 'redux/search/types';
import { AssignmentStatus } from 'types/appointmentAssignments';
import type { IAppointmentState } from 'types/appointments';
import type { GeneralFunction, ICommonCallbackPayload } from 'types/common';
import type { Negotiation } from 'types/negotiation';
import { MobileTableType } from 'types/table';
import type { INotary } from 'types/user';
import { ContactNumberType } from 'types/user';
import {
  convertDateToISO,
  displayWithFallback,
  fastGetDefaultAvatarUrl,
  formatAddress,
  getFullName,
  metersToMiles,
} from 'utils';
import { getLatestAssignment } from 'utils/appointment';

import NotaryTableActionButton from './NotaryTableActionButton';
import { SearchBarContainerStyled } from './styled';

const NotaryTable: React.FC<{
  selectedAppointment?: IAppointmentState;
  refetchTransactionData?: GeneralFunction;
  callbacks?: ICommonCallbackPayload;
}> = ({ selectedAppointment, refetchTransactionData, callbacks }) => {
  const [requestLoadingState, setRequestLoadingState] = useState<Record<string, boolean>>({});
  const [searchInput, setSearchInput] = useState('');
  const [selectedNotary, setSelectedNotary] = useState<INotary>();

  const { data: favoriteNotaries } = useQueryGetWishList();

  const onSearch = useCallback((v: string) => {
    setSearchInput(v);
  }, []);

  const mutationComplete = (error?: any) => {
    if (!error) {
      notification.success({
        message: 'Request changed successfully!',
        duration: 2,
      });
      refetchTransactionData?.();
      callbacks?.callbackOnSuccess?.();
    } else {
      console.error('Error', error);
      notification.error({
        message: 'Request error! Please try again',
        duration: 2,
      });
    }
  };

  const changeRequestLoadingStatus = (notaryId: string, value: boolean) => {
    setRequestLoadingState((c) => ({ ...c, [notaryId]: value }));
  };

  const handleNotaryClick = (notary: INotary) => {
    setSelectedNotary(notary);
  };

  const handleCloseNotaryModal = () => {
    setSelectedNotary(undefined);
  };

  const notaryColumn: ColumnsType<any> = useMemo(
    () => [
      {
        title: 'Full Name',
        dataIndex: 'notary',
        render: (notary: INotary) => (
          <div
            className='gx-d-flex gx-align-items-center hover:cursor-pointer'
            onClick={() => {
              handleNotaryClick(notary);
            }}>
            <Avatar src={fastGetDefaultAvatarUrl(notary)} className='gx-mr-2' />
            <div style={{ flex: '1' }} className='gx-font-weight-medium hover:text-primary-color'>
              {getFullName(notary) || 'None'}
            </div>
          </div>
        ),
        // sorter: (a: ITransactionListTableProps, b: ITransactionListTableProps) => a.reference.localeCompare(b.reference),
      },
      {
        title: 'Email',
        dataIndex: 'email',
        render: (email: string) => (
          <div>
            <span
              className=''
              style={{
                wordBreak: 'break-all',
              }}>
              {displayWithFallback(email)}
            </span>
          </div>
        ),
        // sorter: (a: ITransactionListTableProps, b: ITransactionListTableProps) => a.reference.localeCompare(b.reference),
      },
      {
        title: 'Phone',
        dataIndex: 'phone',
        render: (phone: string) => <span style={{ wordBreak: 'break-word' }}>{displayWithFallback(phone)}</span>,
        // sorter: (a: ITransactionListTableProps, b: ITransactionListTableProps) => a.reference.localeCompare(b.reference),
      },
      {
        title: 'Favorite',
        dataIndex: 'isFavorite',
        width: '10px',
        render: (isFavorite: boolean) => (
          <div className='text-center'>
            <span className='text-primary-color text-lg '>
              {isFavorite ? <HeartFilled color='' /> : <HeartOutlined />}
            </span>
          </div>
        ),
      },
      {
        title: 'Rating',
        dataIndex: 'rating',
        width: '10px',
        render: (rating: number) => (
          <div className='text-center'>
            <span className='text-primary-color'>{rating.toFixed(1)}</span>
          </div>
        ),
      },
      // {
      //   title: 'State',
      //   dataIndex: 'state',
      //   // render: (distance: string) => (
      //   //   <span className=''>{metersToMiles(parseFloat(distance || '0')).toFixed(1)} miles</span>
      //   // ),
      //   // sorter: (a: ITransactionListTableProps, b: ITransactionListTableProps) => a.reference.localeCompare(b.reference),
      // },
      {
        title: 'Distance',
        dataIndex: 'distance',
        align: 'center',
        render: (distance: string) => (
          <div className='text-center'>
            <span className=''>{metersToMiles(parseFloat(distance || '0')).toFixed(1)} miles</span>
          </div>
        ),
        // sorter: (a: ITransactionListTableProps, b: ITransactionListTableProps) => a.reference.localeCompare(b.reference),
      },
      {
        title: 'Availability',
        dataIndex: 'availability',
        align: 'center',
        render: (availability: string) => (
          <div className='text-center'>
            <span className=''>{availability ? 'Yes' : 'No'}</span>
          </div>
        ),
        // sorter: (a: ITransactionListTableProps, b: ITransactionListTableProps) => a.reference.localeCompare(b.reference),
      },
      {
        title: 'Negotiations',
        dataIndex: 'assignmentId',
        align: 'center',
        render: (assignmentId: string) => (
          <div className='text-center'>
            <NegotiationHistory assignmentId={assignmentId} />
          </div>
        ),
      },
      {
        title: 'Status',
        dataIndex: 'action',
        align: 'center',
        width: '15%',
        render: ({
          notaryId,
          status,
          assignmentId,
          negotiation,
        }: {
          notaryId: string;
          status: AssignmentStatus;
          assignmentId: string;
          negotiation: Negotiation;
        }) => {
          const isRequestProcessing = requestLoadingState[notaryId];
          return (
            <NotaryTableActionButton
              selectedAppointment={selectedAppointment}
              negotiation={negotiation}
              assignmentId={assignmentId}
              status={status}
              notaryId={notaryId}
              isRequestProcessing={isRequestProcessing}
              changeRequestLoadingStatus={changeRequestLoadingStatus}
              mutationComplete={mutationComplete}
            />
          );
        },
      },
    ],
    [selectedAppointment, requestLoadingState],
  );

  const dataMapper = useCallback(
    (notary: INotary) => {
      // if (appointmentDay && appointmentTime && availability) {
      //   availability.some((av) => {
      //     if (av.day.toLowerCase() !== DAYS[appointmentDay].toLowerCase()) return false;
      //     const suitableAvailableTimeObject = av.worktimes.find((wt) => {
      //       const wtFromInMinute = convertTimeToMinute(wt.from);
      //       const wtToInMinute = convertTimeToMinute(wt.to);
      //       if (wtFromInMinute <= appointmentTimeInMinutes && wtToInMinute >= totalAppointmentTime) {
      //         return true;
      //       }
      //       return false;
      //     });
      //     if (suitableAvailableTimeObject) {
      //       availableTime = `${suitableAvailableTimeObject.from} - ${suitableAvailableTimeObject.to}`;
      //       return true;
      //     }
      //     return false;
      //   });
      // }
      const suggestedNotaryId = notary.id;
      const assignments = selectedAppointment?.assignments;
      const {
        status: notaryRequestStatus,
        id: assignmentId,
        latestNegotiation,
      } = assignments?.find((assignment) => assignment.notary.id === suggestedNotaryId) || {};
      const isAvailable = notaryRequestStatus === AssignmentStatus.APPROVED ? 'Yes' : notary.isAvailable;
      return {
        key: notary.id,
        notary,
        state: notary.state,
        distance: notary.transactionDistance,
        email: notary.email,
        phone:
          notary.contacts?.find((numberDetail) => numberDetail.numberType === ContactNumberType.CELL)?.number ?? '',
        availability: isAvailable,
        isFavorite: favoriteNotaries?.findFavoriteUsers?.some(
          (favoredNotary) => favoredNotary.favoredUser.id === notary.id,
        ),
        assignmentId,
        action: {
          status: notaryRequestStatus,
          notaryId: suggestedNotaryId,
          assignmentId,
          negotiation: latestNegotiation,
        },
        rating: notary?.rating || 0,
      };
    },
    [selectedAppointment, favoriteNotaries],
  );

  const tableProps = useTableGetNotaryForAssignment({
    columns: notaryColumn,
    dataMapper,
    queryProps: {
      variables: {
        pagination: {
          take: 10,
        },
        transactionAddress: formatAddress(selectedAppointment?.address),
        matchState: selectedAppointment?.address?.state,
        dateTime: convertDateToISO(selectedAppointment?.date || ''),
        duration: selectedAppointment?.duration,
        query: searchInput || undefined,
        requiredScanDoc: !!selectedAppointment?.transaction?.requiredScanDoc,
        appointmentCoordinate: selectedAppointment?.address?.coordinate,
        transactionId: selectedAppointment?.transaction?.id,
      },
      skip: !selectedAppointment,
    },
  });

  return (
    <>
      {selectedNotary && (
        <DefaultModal
          props={{
            width: 1000,
            style: { maxWidth: '100%', padding: 0 },
            visible: Boolean(selectedNotary),
            onCancel: handleCloseNotaryModal,
          }}>
          <NotaryModal notary={selectedNotary} />
        </DefaultModal>
      )}
      <Row className='gx-m-0 gx-p-0'>
        <SearchBarContainerStyled>
          <SearchBarSuggestion onSearch={onSearch} entities={[SearchScopeEnum.USER]} />
        </SearchBarContainerStyled>
        <Col span={24}>
          <Table
            className='gx-table-responsive gx-table-no-bordered'
            {...tableProps}
            mobileDesignType={MobileTableType.RESPONSIVE_TABLE}
            widthThreshold={575}
            rowClassName={(record) => {
              // Animation when just requested
              const latestRequestedAssignment = getLatestAssignment(selectedAppointment?.assignments);
              const isLatestRequested =
                latestRequestedAssignment?.notary?.id === record?.key &&
                latestRequestedAssignment?.status === AssignmentStatus.PENDING;

              return isLatestRequested ? 'row-animation-linear' : '';
            }}
          />
        </Col>
      </Row>
    </>
  );
};

export default React.memo(NotaryTable);
