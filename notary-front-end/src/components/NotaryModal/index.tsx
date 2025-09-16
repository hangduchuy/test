import { StarOutlined } from '@ant-design/icons';
import { Avatar, Button, Card, Col, List, Rate, Row, Tabs } from 'antd';
import EmptyData from 'components/common/EmptyData';
import UserRatingItem from 'components/User/UserRatingItem';
import CommonFileCard from 'components/User/UsersList/UserDetailDrawer/AdminViewTabs/CommonFileCard';
import deviceSizes from 'constants/deviceSizes';
import { LIMIT_PER_PAGE } from 'constants/pagination';
import { NOTARY_MODAL_TABS } from 'constants/user';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import { useQueryGetRatingsByRatedUserId } from 'hooks/apollo/queries/Users/useGetRatingsByRatedUserId';
import useWindowSize from 'hooks/useWindowSize';
import React, { useMemo, useState } from 'react';
import { NotaryDocumentType } from 'types/profile';
import type { IDocumentType, INotary } from 'types/user';
import type { IUserRating } from 'types/userRating';
import { convertRatingToFloat, fastGetDefaultAvatarUrl, getFullName, displayWithFallback } from 'utils';

import { StyledDiv, StyledTab } from './styled';

const NotaryModal: React.FC<{
  notary?: INotary;
}> = ({ notary }) => {
  const [activeTabKey, setActiveTabKey] = useState(NOTARY_MODAL_TABS[0].key);
  const { isMobile } = useWindowSize(deviceSizes.numbers.sm);
  const currentUser = useCurrentLoggedInUser();

  const credentialCards = useMemo(
    () =>
      notary?.documents?.reduce<{
        commissionCards: IDocumentType[];
        bondAndInsuranceCards: IDocumentType[];
      }>(
        (accDocument, document) => {
          if (document.type === NotaryDocumentType.COMMISSION) {
            accDocument.commissionCards.push(document);
          } else {
            accDocument.bondAndInsuranceCards.push(document);
          }
          return accDocument;
        },
        {
          commissionCards: [],
          bondAndInsuranceCards: [],
        },
      ),
    [notary],
  );

  const { data, loading, fetchMore } = useQueryGetRatingsByRatedUserId({
    variables: {
      ratedUserId: notary?.id,
    },
  });

  const dataSource = useMemo(
    () => [
      {
        title: 'Phone',
        value: displayWithFallback(notary?.contacts?.[0]?.number),
      },
      {
        title: 'State',
        value: displayWithFallback(notary?.state),
      },
      {
        title: 'City',
        value: displayWithFallback(notary?.city),
      },
      {
        title: 'Address',
        value: displayWithFallback(notary?.address1),
      },
      {
        title: 'Shipping & Payment',
        value: displayWithFallback(notary?.docShippingAddress?.address1 || notary?.paymentAddress?.address1),
      },
    ],
    [notary],
  );

  const userRatingData = data?.getUserRatingByRatedUserId;

  const NotaryModalTabs = useMemo(() => {
    switch (activeTabKey) {
      case NOTARY_MODAL_TABS[0].key:
        return (
          <List
            itemLayout='horizontal'
            loading={loading}
            loadMore={
              userRatingData?.meta.hasNextPage && (
                <div className='text-center'>
                  <Button
                    className='mx-2 mt-3'
                    onClick={() =>
                      fetchMore({
                        variables: {
                          pagination: {
                            take: (userRatingData?.data.length ?? 0) + LIMIT_PER_PAGE,
                          },
                        },
                      })
                    }>
                    Load More
                  </Button>
                </div>
              )
            }
            header={<StyledDiv className='py-1 text-base'>Feedback</StyledDiv>}
            bordered
            dataSource={userRatingData?.data}
            renderItem={(userRating: IUserRating) => (
              <UserRatingItem userRating={userRating} currentUser={currentUser} />
            )}
          />
        );
      case NOTARY_MODAL_TABS[1].key:
        return (
          <>
            <Card title='Commission' headStyle={{ backgroundColor: '#fbfbfb' }}>
              {credentialCards?.commissionCards && credentialCards.commissionCards.length > 0 ? (
                credentialCards.commissionCards.map((document: IDocumentType) => (
                  <CommonFileCard key={document.id} document={document} />
                ))
              ) : (
                <EmptyData />
              )}
            </Card>
            <Card title='Bond & Insurance' headStyle={{ backgroundColor: '#fbfbfb' }}>
              {credentialCards?.bondAndInsuranceCards && credentialCards.bondAndInsuranceCards.length > 0 ? (
                credentialCards.bondAndInsuranceCards.map((document: IDocumentType) => (
                  <CommonFileCard key={document.id} document={document} />
                ))
              ) : (
                <EmptyData />
              )}
            </Card>
          </>
        );

      default:
        return null;
    }
  }, [notary, userRatingData, activeTabKey]);

  return (
    // <DefaultModal
    //   props={{
    //     width: 1000,
    //     style: { maxWidth: '100%', padding: 0 },
    //     ...props,
    //   }}>
    <>
      <Row className='mb-4' align='bottom'>
        <Col span={6} className='text-center' md={6} xs={24}>
          <Avatar
            size={{ xs: 100, sm: 100, md: 150, lg: 150, xl: 150, xxl: 150 }}
            src={fastGetDefaultAvatarUrl(notary)}
          />
        </Col>
        <Col flex='auto' xs={24} className='text-center md:text-left'>
          <div>
            <p className='text-bold my-2 text-lg md:mt-0 md:text-2xl'>{getFullName(notary) || 'Unknown'}</p>
            {isMobile ? (
              <Rate allowHalf style={{ fontSize: '0.8rem' }} value={notary?.rating} disabled />
            ) : (
              <p className='text-md mt-2'>
                {notary?.contacts?.[0]?.number && (
                  <>
                    <span>{notary?.contacts?.[0]?.number}</span>
                    <span
                      className='text-md mx-2'
                      style={{
                        color: '#989898',
                      }}>
                      &#9679;
                    </span>
                  </>
                )}

                {notary?.email}
              </p>
            )}
          </div>
          {isMobile ? (
            <div className='mt-2 flex flex-wrap gap-x-5 text-left'>
              {[{ title: 'Email', value: notary?.email }, ...dataSource].map((item) => (
                <p key={item.title} style={{ flex: '45%', whiteSpace: 'nowrap' }}>
                  <span
                    style={{
                      color: '#989898',
                    }}>
                    {item.title}: &nbsp;
                  </span>
                  {item.value}
                </p>
              ))}
            </div>
          ) : (
            <div>
              <StarOutlined />
              <span className='text-primary-color ml-1 text-lg'>{convertRatingToFloat(notary?.rating)}</span>
            </div>
          )}
          <StyledTab activeKey={activeTabKey} onChange={setActiveTabKey}>
            {NOTARY_MODAL_TABS.map((tab) => (
              <Tabs.TabPane tab={tab.title} key={tab.key} forceRender={false} />
            ))}
          </StyledTab>
        </Col>
      </Row>
      <Row className='notaryModalTabs'>
        <Col span={14} sm={14} xs={24}>
          {NotaryModalTabs}
        </Col>
        <Col span={10} sm={10} xs={0}>
          <List
            bordered
            dataSource={dataSource}
            renderItem={(item) => (
              <List.Item>
                <div
                  className='mr-4 font-normal'
                  style={{
                    color: '#989898',
                  }}>
                  {item.title}
                </div>
                <div className='flex-1'>{item.value}</div>
              </List.Item>
            )}
          />
        </Col>
      </Row>
    </>
    // </DefaultModal>
  );
};

export default React.memo(NotaryModal);
