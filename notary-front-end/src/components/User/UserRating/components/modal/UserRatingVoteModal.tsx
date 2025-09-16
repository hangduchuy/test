import { useMutation } from '@apollo/client';
import { Button, Space } from 'antd';
import TextArea from 'antd/lib/input/TextArea';
import React, { memo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { RATE_PARTNER_AFTER_JOB } from 'services/graphql/mutations/userRatings';
import type { IAppointmentState } from 'types/appointments';
import type { GeneralFunction } from 'types/common';
import type { IUser } from 'types/user';
import { defaultNotification } from 'utils';

import { SubmitButtonWrapper } from '../../styled';
import UserInformationRating from '../UserInformationRating';

const UserRating: React.FC<{
  closeModal?: GeneralFunction;
  refetchTransactionData?: GeneralFunction;
  ratedUser?: IUser;
  appointment: IAppointmentState;
}> = ({ closeModal, refetchTransactionData, ratedUser, appointment }) => {
  const [ratingValue, setRatingValue] = useState(0);
  const [review, setReview] = useState('');

  const { t } = useTranslation();

  const [ratePartnerAfterJob] = useMutation(RATE_PARTNER_AFTER_JOB);

  const handleSubmit = () => {
    if (!ratingValue) {
      defaultNotification({ failure: 'You must choose rating!' });
      return;
    }
    ratePartnerAfterJob({
      variables: {
        doc: {
          rating: ratingValue,
          ratedUser: ratedUser?.id,
          appointment: appointment.id,
          ...(review && { review }),
        },
      },
      onCompleted() {
        defaultNotification({ success: 'Successfully rated!' });
        refetchTransactionData?.();
        closeModal?.();
      },
      onError(error) {
        console.log(error);
        defaultNotification({ failure: 'The rating process failed due to an error' });
      },
    });
  };
  return (
    <Space direction='vertical' size='middle' className='rate-user w-full'>
      <UserInformationRating ratedUser={ratedUser} setRatingValue={setRatingValue} ratingValue={ratingValue} />
      <TextArea
        className='rating-experience'
        value={review}
        placeholder={t('rating.placeholderReview')}
        autoSize={{ minRows: 5, maxRows: 10 }}
        onChange={(event: React.ChangeEvent<HTMLTextAreaElement>) => setReview(event.target.value)}
      />
      <SubmitButtonWrapper>
        <Button onClick={handleSubmit}>Submit</Button>
      </SubmitButtonWrapper>
    </Space>
  );
};

export default memo(UserRating);
