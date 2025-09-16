import { CheckCircleOutlined } from '@ant-design/icons';
import { Avatar, Empty, Tooltip } from 'antd';
// import Gallery from 'components/common/Gallery';
import { FORMAT_DATE_TIME_US_FOR_DISPLAY } from 'constants/days';
import moment from 'moment';
import type { FC } from 'react';
import React from 'react';
import type { IReturnedDocumentFeedback } from 'types/file';
import { getDefaultAvatarUrl } from 'utils';

import Gallery from './Gallery';
import { timeSince } from './helpers';
import { StyledPreviewFeedback, StyledPreviewFeedbackContent, StyledPreviewFeedbackHeader, Watermark } from './styled';

interface IDocumentFeedbackProps {
  wrapperId: string;
  documentFeedback?: IReturnedDocumentFeedback;
}

const DocumentFeedback: FC<IDocumentFeedbackProps> = ({ wrapperId, documentFeedback }) => {
  if (!documentFeedback) {
    return (
      <StyledPreviewFeedback id={wrapperId}>
        <Empty description='No feedback yet' image={Empty.PRESENTED_IMAGE_SIMPLE} />
      </StyledPreviewFeedback>
    );
  }
  const { user, createdAt, content, status } = documentFeedback;
  const formattedStatus = status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
  const isAccepted = status === 'ACCEPTED';
  const formattedUSDate = moment(createdAt).format(FORMAT_DATE_TIME_US_FOR_DISPLAY);
  const userFullName = `${user.firstName} ${user.lastName}`;

  return (
    <StyledPreviewFeedback id={wrapperId}>
      <StyledPreviewFeedbackHeader>
        <div className='feedback__user-avatar'>
          <Avatar size={50} src={user.avatar?.thumbnailPipeFrom || getDefaultAvatarUrl(userFullName)} />
        </div>
        <div className='feedback__user-full-name'>
          <h3>{userFullName}</h3>
        </div>
        <div className='feedback__status'>
          <div
            style={{
              color: isAccepted ? '#51a351' : '#fb565e',
            }}
            className='feedback__decision'>
            {formattedStatus}
          </div>
          {/* <span className='feedback__separator'>&middot;</span> */}
          <div className='feedback__date'>
            <Tooltip title={formattedUSDate}>{createdAt ? timeSince(new Date(createdAt)) : ''}</Tooltip>
          </div>
        </div>
      </StyledPreviewFeedbackHeader>

      <StyledPreviewFeedbackContent
        style={{
          minHeight: isAccepted ? '160px' : 'auto',
        }}>
        <div className='mt-2' dangerouslySetInnerHTML={{ __html: content }} />
        <Gallery files={documentFeedback.files} />
        {isAccepted && (
          <Watermark>
            <CheckCircleOutlined />
          </Watermark>
        )}
      </StyledPreviewFeedbackContent>
    </StyledPreviewFeedback>
  );
};
export default React.memo(DocumentFeedback);
