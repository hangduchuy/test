import { CommentOutlined } from '@ant-design/icons';
import { Popover } from 'antd';
import type { TooltipPlacement } from 'antd/lib/tooltip';
import CircularProgress from 'components/CircularProgress';
import EmptyData from 'components/common/EmptyData';
import deviceSizes from 'constants/deviceSizes';
import { useInfiniteQueryGetNegotiations } from 'hooks/apollo/queries/Negotiation/useInfinititeNegotiations';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import useWindowSize from 'hooks/useWindowSize';
import type { BaseSyntheticEvent } from 'react';
import React from 'react';
import { OrderEnum } from 'types/common';
import type { Negotiation } from 'types/negotiation';
import { RoleEnum } from 'types/user';
import { handleThrottleInfiniteScrollUp } from 'utils';

import NegotiationBlock from './NegotiationBlock';
import { NegotiationBlockWrapper } from './styled';

const NegotiationHistory: React.FC<{
  assignmentId?: string;
  iconClassName?: string;
  textIcon?: string;
  popoverPlacement?: TooltipPlacement;
}> = ({ assignmentId = '', iconClassName, textIcon, popoverPlacement }) => {
  const currentUser = useCurrentLoggedInUser();
  const { isMobile } = useWindowSize(deviceSizes.numbers.md);

  const { data, loading, fetchNextPageData } = useInfiniteQueryGetNegotiations({
    queryProps: {
      skip: !assignmentId,
      variables: {
        assignmentId,
        order: {
          createdAt: OrderEnum.DESC,
        },
      },
    },
  });
  const negotiations = data as Negotiation[];

  const isClientSide = currentUser?.role === RoleEnum.ADMIN || currentUser?.role === RoleEnum.CLIENT;

  return (
    <Popover
      overlayClassName={`gx-popover-horizantal negotiation-container ${isMobile ? 'w-full' : 'w-1/3'}`}
      placement={isMobile ? 'top' : popoverPlacement || 'left'}
      trigger='click'
      content={
        <NegotiationBlockWrapper
          className='flex w-full flex-col-reverse overflow-scroll overflow-x-hidden py-2 pr-4 md:flex-col'
          onScroll={(e: BaseSyntheticEvent) => {
            if (loading) {
              return;
            }
            handleThrottleInfiniteScrollUp(e.target, fetchNextPageData);
          }}>
          {negotiations && negotiations.length > 0 ? (
            <>
              {negotiations.map((negotiation) => {
                const isPartner = isClientSide
                  ? negotiation.user?.role === RoleEnum.NOTARY
                  : currentUser?.role !== negotiation.user?.role;
                return <NegotiationBlock key={negotiation.id} negotiation={negotiation} isPartner={isPartner} />;
              })}
              {loading && <CircularProgress />}
            </>
          ) : (
            <EmptyData />
          )}
        </NegotiationBlockWrapper>
      }>
      <button
        type='button'
        className='hover:text-primary-color m-auto flex items-center'
        onClick={(e) => {
          e.stopPropagation();
        }}>
        <CommentOutlined className={`text-lg ${iconClassName}`} />
        <span className='ml-1'>{textIcon}</span>
      </button>
    </Popover>
  );
};

export default React.memo(NegotiationHistory);
