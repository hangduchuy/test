/* eslint-disable no-nested-ternary */
import { Tooltip } from 'antd';
import AddressFormatComponent from 'components/common/AddressFormatComponent';
import AvatarGroup from 'components/common/AvatarGroup';
import { TextOnlyButtonStyled } from 'components/Transaction/styled';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import React, { useMemo } from 'react';
import type { GeneralFunction } from 'types/common';
import { RoleEnum } from 'types/user';
import { fastGetDefaultAvatarUrl, formatCurrency, formatListNames, getFullName } from 'utils';

import type { GeneralInformationItemProps, GeneralInformationTransaction } from '../../types';
import SectionHeader from '../SectionHeader';
import GeneralInformationItem from './GeneralInformationItem';

const GeneralInformation: React.FC<{
  transaction?: GeneralInformationTransaction;
  isAllowAction?: boolean;
  onAssignTransactionClick?: GeneralFunction;
  onChangeReturnLocationButtonClick?: GeneralFunction;
}> = ({ transaction, isAllowAction, onAssignTransactionClick, onChangeReturnLocationButtonClick }) => {
  const user = useCurrentLoggedInUser();
  const userRole = user.role;
  const isClient = userRole === RoleEnum.CLIENT;

  const generalInformationItems: GeneralInformationItemProps[] = useMemo(() => {
    const assigners = transaction?.assigners || [];
    const isOwner = transaction?.createdBy?.id === user?.id;
    const isAssigner = transaction?.assigners?.some((assigner) => assigner.id === user?.id);
    const isClientRelatedToTransaction = isClient && (isOwner || isAssigner);

    return [
      {
        title: 'Assigned to',
        value: (
          <div className='my-0 flex flex-wrap items-center gap-2 leading-3 xl:my-2 2xl:my-0'>
            {assigners.length > 0 ? (
              assigners.length > 1 ? (
                <Tooltip title={formatListNames(assigners.map((assigner) => getFullName(assigner)))} placement='top'>
                  <span>
                    <AvatarGroup
                      sources={[...assigners]
                        .sort((a, b) => getFullName(a).localeCompare(getFullName(b)))
                        .map((assigner) => fastGetDefaultAvatarUrl(assigner))}
                    />
                  </span>
                </Tooltip>
              ) : (
                getFullName(assigners[0])
              )
            ) : (
              <div>None</div>
            )}
            {isClientRelatedToTransaction && (
              <div className='mb-0 xl:mb-2 2xl:mb-0'>
                <TextOnlyButtonStyled
                  onClick={() => {
                    onAssignTransactionClick?.();
                  }}>
                  Set Participants
                </TextOnlyButtonStyled>
              </div>
            )}
          </div>
        ),
        className: 'flex items-center',
      },
      {
        title: 'Reference Number',
        value: transaction?.reference,
      },
      {
        title: 'Scanned Delivery',
        value: transaction?.requiredScanDoc ? 'Required' : 'Not Required',
      },
      {
        title: 'Transaction Type',
        value: transaction?.transactionType?.name,
      },
      {
        title: 'Location',
        value: transaction?.location?.name,
      },
      {
        title: 'Total Fees',
        value: <span className='text-[#C8007B]'>{formatCurrency(transaction?.clientFee || 0)}</span>,
      },
      // {
      //   title: isAdmin ? 'Notary Earnings' : 'Notary Price',
      //   value: (
      //     <>
      //       <span className='text-[#C8007B]'>{formatCurrency(notaryPrice)}</span>
      //       <span className='text-xs text-label-color'> / Appointment {isAdmin && '(Average)'}</span>
      //     </>
      //   ),
      // },
      // {
      //   title: 'Broke Price',
      //   value: (
      //     <>
      //       <span className='text-[#C8007B]'>{formatCurrency(transactionPrice?.systemInPersonFee || 0)}</span>
      //       <span className='text-xs text-label-color'> / Appointment</span>
      //     </>
      //   ),
      // },
    ];
  }, [transaction, user]);

  return (
    <div className='flex flex-col gap-6'>
      <div className='general-information'>
        <SectionHeader title='General Information' className='transaction-detail-header' />
        <div className='appointment-information mt-1'>
          {generalInformationItems.map((item) => (
            <GeneralInformationItem
              key={item.title}
              title={item.title}
              value={item.value}
              className={item?.className}
            />
          ))}
        </div>
      </div>
      <div className='appointment-description'>
        <p className='text-label-color text-sm'>Description</p>
        <p className='text-sm'>{transaction?.description}</p>
      </div>
      <div className='appointment-returned-document'>
        <div className='items-item flex gap-2'>
          <p className='text-label-color text-sm'>Completed Document Return Address</p>
          {isAllowAction && (
            <Tooltip title='Change return shipping address'>
              <span
                className='text-primary-color cursor-pointer text-sm hover:opacity-70'
                onClick={() => {
                  onChangeReturnLocationButtonClick?.();
                }}>
                (Change)
              </span>
            </Tooltip>
          )}
        </div>
        <p className='m-0 flex-1 text-base'>
          <AddressFormatComponent addressDetail={transaction?.returnShippingAddress} separateLines />
        </p>
      </div>
    </div>
  );
};

export default React.memo(GeneralInformation);
