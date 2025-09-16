import { Row } from 'antd';
import type { DayType } from 'constants/days';
import DAYS from 'constants/days';
import React from 'react';
import { useTranslation } from 'react-i18next';
import type { ITabDetailCommonProps } from 'types/UserTable';
import type { IWorkTime } from 'types/worktime';

import { DetailContainerStyled, InfoTextStyled, LabelStyled, WorktimeStyled } from '../styled';

const Availability: React.FC<ITabDetailCommonProps> = ({ user }) => {
  const { availability } = user;

  const { t } = useTranslation();

  const generateWorktimes = (worktime: IWorkTime, index: number, fullWorktimes: IWorkTime[]) => (
    <WorktimeStyled key={index} $index={index} $isLastItem={index === fullWorktimes.length - 1}>
      {worktime.from} - {worktime.to}
    </WorktimeStyled>
  );

  const generateAvailabilityDays = (day: DayType) => {
    const avail = availability.find((av) => av.day.toLowerCase() === day.toLowerCase());
    if (!avail) return null;
    return (
      <DetailContainerStyled key={day}>
        <LabelStyled>{t(`days.${avail.day.toLowerCase()}` as any)}</LabelStyled>
        <InfoTextStyled>
          <Row className='gx-m-0'>
            {avail.availability && avail.worktimes && avail.worktimes.length > 0
              ? avail.worktimes.map(generateWorktimes)
              : 'None'}
          </Row>
        </InfoTextStyled>
      </DetailContainerStyled>
    );
  };

  return <>{DAYS.map(generateAvailabilityDays)}</>;
};

export default React.memo(Availability);
