import { Tag } from 'antd';
import Avatar from 'antd/lib/avatar/avatar';
import UserShortDisplay from 'components/UserInfo/UserShortDisplay';
import { FORMAT_DATE_TIME } from 'constants/days';
import type { LoggerActivityTypes } from 'constants/logger';
import { LoggerActionEnum } from 'constants/logger';
import { useTableLogger } from 'hooks/apollo/queries/Transactions/useGetLogger';
import { useInfiniteGetUsersHaveTransactionActivity } from 'hooks/apollo/queries/Transactions/useGetUsersHaveTransactionActivity';
import moment from 'moment';
import type { BaseSyntheticEvent } from 'react';
import React from 'react';
import { useParams } from 'react-router';
import { OrderEnum } from 'types/common';
import type { ITransactionLog } from 'types/transactionLog';
import type { IUser } from 'types/user';
import { RoleEnum } from 'types/user';
import { fastGetDefaultAvatarUrl } from 'utils';

export const useTransactionActivityTabProps = (isActive?: boolean) => {
  const params: Record<string, string> = useParams();
  const transactionId = params.id;
  const userFilterOptionsMapper = (user: IUser) => ({
    value: user.id,
    label: (
      <div className='flex items-center'>
        <Avatar
          style={{ width: 25, height: 25 }}
          src={user.avatar?.thumbnailPipeFrom || fastGetDefaultAvatarUrl(user)}
        />
        <div className='ml-2'>{`${user.firstName} ${user.lastName}`}</div>
      </div>
    ),
  });
  const { fetchNextPageData, options: userFilterOptions } = useInfiniteGetUsersHaveTransactionActivity<IUser>({
    optionMapper: userFilterOptionsMapper,
    queryProps: {
      variables: {
        transactionId,
      },
    },
  });

  const onUserFilterScrollToGetNextData = (e: BaseSyntheticEvent) => {
    const { target } = e;
    if (target.scrollTop + target.offsetHeight >= target.scrollHeight - 10) {
      fetchNextPageData?.();
    }
  };

  const loggerColumn = [
    {
      title: 'Date Time',
      dataIndex: 'createdAt',
      render: (createdAt: string) => <div>{moment(createdAt).format(FORMAT_DATE_TIME)}</div>,
    },
    {
      title: 'User',
      dataIndex: 'user',
      render: (user: IUser) =>
        user ? (
          <div className='flex items-center'>
            <UserShortDisplay user={user} />
            {user.role === RoleEnum.NOTARY && (
              <Tag color='blue' style={{ margin: 0, marginLeft: '5px' }}>
                {user.role}
              </Tag>
            )}
          </div>
        ) : null,
    },
    {
      title: 'Activity Action',
      dataIndex: 'activityType',
      render: (activityType: LoggerActivityTypes) => <div className='uppercase'>{LoggerActionEnum[activityType]}</div>,
    },
    {
      title: 'Activity Message',
      dataIndex: 'details',
      render: (details: { message: string }) => <div>{details.message}</div>,
      width: '45%',
    },
  ];

  const dataMapper = (log: ITransactionLog) => ({ key: log.id, ...log });

  const tableProps = useTableLogger<ITransactionLog, ITransactionLog & { key: string }>({
    queryProps: {
      variables: {
        transaction: transactionId,
        order: {
          createdAt: OrderEnum.DESC,
        },
      },
      skip: !isActive,
    },
    columns: loggerColumn,
    dataMapper,
  });

  return { tableProps, userFilterOptions, onUserFilterScrollToGetNextData };
};
