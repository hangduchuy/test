import { Col } from 'antd';
import DataCard from 'components/DataCard';
import { bondTypeLabel } from 'components/ProfileContent/BondAndInsurance/types';
import { ExtraFieldStatus } from 'components/ProfileContent/NotaryCommissions/types';
import ExtraField from 'components/ProfileContent/NotaryFileUploadTemplate/ExtraField';
import { DEFAULT_FORMAT_DATE_US } from 'constants/days';
import get from 'lodash/get';
import moment from 'moment';
import React from 'react';
import type { GeneralFunction } from 'types/common';
import { NotaryDocumentType } from 'types/profile';
import type { IDocumentType } from 'types/user';
import { getFormattedDate, getUsStates } from 'utils';

const getEffectiveDateInfo = (policyStartDate: string, policyExpireDate: string): any[] => {
  const effectiveStartDayTime = new Date(policyStartDate).getTime();
  const effectiveExpiredDayTime = new Date(policyExpireDate).getTime();
  const currentTime = Date.now();
  let policyEffectiveDateStatus: ExtraFieldStatus;
  let tooltip: string;
  let color: string;
  if (currentTime - effectiveExpiredDayTime > 0) {
    policyEffectiveDateStatus = ExtraFieldStatus.DANGER;
    tooltip = 'Expired';
    color = 'red';
  } else if (effectiveStartDayTime > currentTime) {
    policyEffectiveDateStatus = ExtraFieldStatus.PENDING;
    tooltip = 'Pending';
    color = '#F7CB73';
  } else {
    policyEffectiveDateStatus = ExtraFieldStatus.ACTIVE;
    tooltip = 'Active';
    color = '#10893E';
  }
  return [policyEffectiveDateStatus, tooltip, color];
};

const CommonFileCard: React.FC<{
  document: IDocumentType<any>;
  onClick?: GeneralFunction;
}> = ({ document, onClick }) => {
  const { type, details, id, files } = document;
  const { originThumbnail, resizedThumbnail } = files.reduce(
    (thumbnailAcc, f) => {
      thumbnailAcc.originThumbnail.push(f.pipeFrom || f.thumbnailPipeFrom);
      thumbnailAcc.resizedThumbnail.push(f.thumbnailPipeFrom || f.pipeFrom);
      return thumbnailAcc;
    },
    { originThumbnail: [], resizedThumbnail: [] } as Record<string, string[]>,
  );
  if (type === NotaryDocumentType.COMMISSION) {
    const { state, county, commissionNo, commissionPeriod } = details; // Notary commission detail
    const dayFrom = moment(getFormattedDate(get(commissionPeriod, '0', ''))[0]).format(DEFAULT_FORMAT_DATE_US);
    const dayTo = moment(getFormattedDate(get(commissionPeriod, '1', ''))[0]).format(DEFAULT_FORMAT_DATE_US);
    const isCommissionExpired = Date.now() - new Date(dayTo).getTime() > 0;
    const status = isCommissionExpired ? ExtraFieldStatus.DANGER : ExtraFieldStatus.DEFAULT;
    const extraFields = [
      <ExtraField
        key='userProfile.notaryCommissions.commissionNo'
        labelId='userProfile.notaryCommissions.commissionNo'
        data={commissionNo || ''}
      />,
      <ExtraField
        key='userProfile.notaryCommissions.commissionStartDate'
        labelId='userProfile.notaryCommissions.commissionStartDate'
        data={dayFrom}
      />,
      <ExtraField
        key='userProfile.notaryCommissions.commissionEndDate'
        labelId='userProfile.notaryCommissions.commissionEndDate'
        status={status}
        data={dayTo}
        tooltip={status === ExtraFieldStatus.DANGER ? 'Expired' : ''}
      />,
    ];
    return (
      <Col key={id} span={24}>
        <DataCard
          mobileWidth='100%'
          mobileHeight='auto'
          responsive
          mobileThreshold={630}
          avatarSizesMobile={{ height: '120px' }}
          avatarSizes={{ width: '150px' }}
          onClick={onClick}
          avatar={resizedThumbnail}
          originAvatar={originThumbnail}
          main={state ? getUsStates(state) : ''}
          sub={county}
          extra={extraFields}
          height='200px'
        />
      </Col>
    );
  }
  if (type === NotaryDocumentType.BOND) {
    const { policyEffectiveDate, policyNo, company } = details;
    const { bondType } = details;
    const subField = get(bondTypeLabel, bondType) || '';
    const policyStartDate = moment(getFormattedDate(get(policyEffectiveDate, '0', ''))[0]).format(
      DEFAULT_FORMAT_DATE_US,
    );
    const policyExpireDate = moment(getFormattedDate(get(policyEffectiveDate, '1', ''))[0]).format(
      DEFAULT_FORMAT_DATE_US,
    );
    const [policyEffectiveDateStatus, cardTooltip, tooltipColor] = getEffectiveDateInfo(
      policyStartDate,
      policyExpireDate,
    );

    // let status: ExtraFieldStatus;
    // switch(status) {
    //   case ExtraFieldStatus.ACTIVE:
    //     status =
    // }
    const extraFields = [
      <ExtraField
        key='userProfile.bondAndInsurance.policyNumber'
        labelId='userProfile.bondAndInsurance.policyNumber'
        data={policyNo}
      />,
      <ExtraField
        key='userProfile.bondAndInsurance.policyEffectiveDate.start'
        labelId='userProfile.bondAndInsurance.policyEffectiveDate.start'
        data={policyStartDate}
      />,
      <ExtraField
        key='userProfile.bondAndInsurance.policyEffectiveDate.expired'
        status={policyEffectiveDateStatus}
        labelId='userProfile.bondAndInsurance.policyEffectiveDate.expired'
        data={policyExpireDate}
        tooltip={policyEffectiveDateStatus === ExtraFieldStatus.DANGER ? 'Expired' : ''}
      />,
    ];

    return (
      <Col key={id} span={24}>
        <DataCard
          mobileWidth='100%'
          mobileHeight='auto'
          responsive
          mobileThreshold={630}
          avatarSizesMobile={{ height: '120px' }}
          avatarSizes={{ width: '150px' }}
          onClick={onClick}
          avatar={resizedThumbnail}
          originAvatar={originThumbnail}
          main={company}
          sub={subField}
          extra={extraFields}
          height='200px'
          status={policyEffectiveDateStatus}
          statusTooltip={cardTooltip}
          statusTooltipColor={tooltipColor}
        />
      </Col>
    );
  }
  return null;
};

export default React.memo(CommonFileCard);
