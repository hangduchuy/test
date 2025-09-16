import { Avatar, Button, Col, List, Rate, Row } from 'antd';
import IconComponent from 'components/common/IconComponent';
import InputFieldsGenerator from 'components/InputFieldsGenerator';
import TextReadMore from 'components/TextReadMore';
import { LIMIT_PER_PAGE } from 'constants/pagination';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import { useQueryGetRatingsByRatedUserId } from 'hooks/apollo/queries/Users/useGetRatingsByRatedUserId';
import moment from 'moment';
import React, { memo } from 'react';
import type { IUser } from 'types/user';
import { fastGetDefaultAvatarUrl, getFullName } from 'utils';

import UserInformationRating from '../UserInformationRating';

const UserRatingViewModal: React.FC<{ ratedUser?: IUser }> = ({ ratedUser }) => {
  const currentUser = useCurrentLoggedInUser();

  const { data, loading, fetchMore } = useQueryGetRatingsByRatedUserId({
    variables: {
      ratedUserId: ratedUser?.id,
    },
  });
  const userRatingData = data?.getUserRatingByRatedUserId;
  return (
    <div className='px-2'>
      <UserInformationRating ratedUser={ratedUser} ratingValue={userRatingData?.average} />
      <Row className='mt-2'>
        <Col span={24}>
          <InputFieldsGenerator
            dataFields={[
              {
                label: 'Company',
                value: ratedUser?.company?.name,
                sideFields: [
                  {
                    label: 'Email',
                    value: (
                      <div className='mt-1 flex sm:mt-0'>
                        {ratedUser?.email ? (
                          <>
                            <IconComponent color='#038fde' className='mr-1' name='email' />
                            <a href={`mailto:${ratedUser.email}`}>{ratedUser.email}</a>
                          </>
                        ) : (
                          'None'
                        )}
                      </div>
                    ),
                    size: 10,
                  },
                ],
              },
              {
                label: 'City',
                value: ratedUser?.city,
                sideFields: [
                  {
                    label: 'State',
                    value: ratedUser?.state || 'None',
                    size: 10,
                  },
                ],
              },
            ]}
          />
        </Col>
      </Row>
      <p className='gx-mb-0 mt-4 text-start sm:text-lg lg:text-xl'>
        Ratings & Review ({userRatingData?.meta.itemCount || 0})
      </p>
      <List
        itemLayout='horizontal'
        dataSource={userRatingData?.data}
        loading={loading}
        loadMore={
          userRatingData?.meta.hasNextPage && (
            <Button
              className='mt-3'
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
          )
        }
        renderItem={(item) => (
          <List.Item key={item?.id}>
            <List.Item.Meta
              avatar={<Avatar src={fastGetDefaultAvatarUrl(item?.raterUser)} />}
              title={
                <>
                  <p className={`gx-mb-0 ${item?.raterUser?.id === currentUser.id && 'font-medium'}`}>
                    {getFullName(item?.raterUser)}
                  </p>
                  <p className='gx-mb-0'>{moment(item?.createdAt).fromNow()}</p>
                  <Rate allowHalf style={{ fontSize: '0.8rem' }} value={item?.rating} disabled />
                </>
              }
              description={<TextReadMore text={item?.review} />}
            />
          </List.Item>
        )}
      />
    </div>
  );
};

export default memo(UserRatingViewModal);
