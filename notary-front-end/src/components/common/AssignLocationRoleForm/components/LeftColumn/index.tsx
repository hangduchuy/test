import classnames from 'classnames';
import CircularProgress from 'components/CircularProgress';
import ButtonWithSpinner from 'components/common/ButtonWithSpinner';
import EmptyData from 'components/common/EmptyData';
import { InputComponent } from 'components/common/Input';
import React, { useMemo } from 'react';
import { INPUT_TYPE } from 'types/input';
import { LocationRole } from 'types/location';

import type { ILeftColumn } from '../../types';

const LeftColumn: React.FC<ILeftColumn> = ({
  title,
  data,
  dataMapper,
  onChange,
  onDelete,
  values,
  hidden,
  isMobile,
  onTitleButtonClick,
  loading,
}) => {
  const hideColumnClass = classnames(
    'h-100 left-column-form border-gray-border flex-1 overflow-y-auto p-4 transition-all duration-150',
    {
      'border-r': !isMobile,
      'w-full': isMobile,
      'absolute -translate-x-full': isMobile && hidden,
    },
  );

  const LeftColumnComponent = useMemo(
    () =>
      data?.map((d) => {
        const { component, className: dataRowClassName, disableRow } = dataMapper?.(d) || {};
        return (
          <div
            className={`left-column-row border-gray-border flex items-center border-x border-b p-3 first:border-t ${
              dataRowClassName || ''
            }`}
            key={d.id}>
            {component && <div className='flex-1'>{component}</div>}
            <div className='ml-2 flex items-center'>
              <InputComponent
                style={{ marginBottom: 0, minWidth: 103 }}
                type={INPUT_TYPE.SELECT}
                name={d.id}
                value={values?.[d.id]}
                disabled={disableRow}
                onChange={(v: LocationRole) => {
                  if (!disableRow) onChange?.(v, d);
                }}
                inputOptions={[
                  {
                    label: 'Employee',
                    value: LocationRole.EMPLOYEE,
                  },
                  {
                    label: 'Admin',
                    value: LocationRole.LOCATION_ADMIN,
                  },
                ]}
              />
              <div className='ml-2'>
                <ButtonWithSpinner
                  width='auto'
                  style={{ padding: '0 5px' }}
                  buttonType='text'
                  onClick={() => {
                    if (!disableRow) onDelete?.(d);
                  }}>
                  <span className='text-lg'>x</span>
                </ButtonWithSpinner>
              </div>
            </div>
          </div>
        );
      }),
    [data, dataMapper, onChange, onDelete],
  );

  return (
    <div className={hideColumnClass}>
      <div className='mb-4 flex '>
        <div className='flex-1 p-1 text-lg'>{title}</div>
        {isMobile && (
          <div>
            <ButtonWithSpinner
              width='auto'
              height='auto'
              bgColor='transparent'
              color='#038fde'
              onClick={onTitleButtonClick}>
              <span className=''>+ Add</span>
            </ButtonWithSpinner>
          </div>
        )}
      </div>
      <div className='overflow-y-auto overflow-x-hidden'>
        {LeftColumnComponent}
        {loading && <CircularProgress />}
        {!data?.length && !loading && <EmptyData />}
      </div>
    </div>
  );
};

export default React.memo(LeftColumn);
