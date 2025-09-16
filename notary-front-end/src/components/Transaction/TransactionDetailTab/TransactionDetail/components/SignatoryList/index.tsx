import { List, Skeleton } from 'antd';
import { EditIcon } from 'components/SvgIcons';
import { AddIcon } from 'components/SvgIcons/AddIcon';
import SignatoryRow from 'components/User/SignatoryRow';
import React from 'react';
import { useTranslation } from 'react-i18next';
import type { GeneralFunction } from 'types/common';
import type { ICommonUserWithContact } from 'types/user';

import SectionHeader from '../SectionHeader';

type ISignatory = ICommonUserWithContact;
const SignatoryList: React.FC<{
  signatories?: ISignatory[];
  isAllowAction?: boolean;
  onEditSignatoryClick?: GeneralFunction;
  onAddSignatoryClick?: GeneralFunction;
}> = ({ signatories, isAllowAction, onEditSignatoryClick, onAddSignatoryClick }) => {
  const { t } = useTranslation();

  return (
    <>
      <SectionHeader
        title='Signatories'
        count={signatories?.length || 0}
        explain={t('question.signatory')}
        onRightIconClick={() => {
          onAddSignatoryClick?.();
        }}
        rightIcon={<AddIcon size={18} color='#038fde' className='md:mr-4' />}
        isAllowAction={isAllowAction}
        className='transaction-detail-header justify-between'
      />
      <div className='my-2 flex flex-1 shrink-0 flex-col gap-4 overflow-y-auto pr-4'>
        <List
          itemLayout='horizontal'
          dataSource={signatories}
          renderItem={(signatory) => (
            <List.Item
              style={{
                color: 'unset',
              }}>
              <Skeleton avatar title={false} loading={false} active>
                <SignatoryRow
                  signatory={signatory}
                  onIconClick={() => {
                    onEditSignatoryClick?.(signatory);
                  }}
                  icon={isAllowAction && <EditIcon color='#8187B9' size={18} className='w-4' />}
                />
              </Skeleton>
            </List.Item>
          )}
        />
      </div>
    </>
  );
};

export default React.memo(SignatoryList);
