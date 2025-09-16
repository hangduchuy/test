import classnames from 'classnames';
import CircularProgress from 'components/CircularProgress';
import type { IRightColumn } from 'components/common/AssignLocationRoleForm/types';
import ButtonWithSpinner from 'components/common/ButtonWithSpinner';
import EmptyData from 'components/common/EmptyData';
import IconComponent from 'components/common/IconComponent';
import SearchBarSuggestion from 'components/common/SearchBarSuggestion';
import React, { useMemo } from 'react';
import { SearchScopeEnum } from 'redux/search/types';

const RightColumn: React.FC<IRightColumn> = ({
  dataMapper,
  data,
  onClick,
  isMobile,
  hidden,
  onTitleButtonClick,
  onSearch,
  onScroll,
  loading,
}) => {
  const hideColumnClass = classnames('right-column-form h-full overflow-y-auto p-4 transition-all duration-150', {
    'w-1/3': !isMobile,
    'w-full': isMobile,
    'absolute translate-x-full': isMobile && hidden,
    // '-translate-x-full': isMobile && hidden,
  });

  const RightColumnComponent = useMemo(
    () =>
      data?.map((d) => {
        const { component, className: dataRowClassName, disableRow } = dataMapper?.(d) || {};
        return (
          <div
            className={`border-gray-border right-column-row flex border-x border-b first:border-t ${
              dataRowClassName || ''
            }`}
            key={d.id}>
            <div className='flex flex-1 items-center p-2'>
              <div className='line-clamp-1'>{component}</div>
            </div>
            <div className='flex items-center p-2'>
              <ButtonWithSpinner
                height='auto'
                width='30px'
                color='#038fde'
                buttonType='text'
                onClick={() => {
                  if (!disableRow) onClick?.(d);
                  // onTitleButtonClick?.();
                }}>
                <span className='text-xl'>+</span>
              </ButtonWithSpinner>
            </div>
          </div>
        );
      }),
    [data, onClick],
  );
  return (
    <div onScroll={onScroll} className={hideColumnClass}>
      {isMobile && (
        <ButtonWithSpinner
          buttonType='text'
          onClick={onTitleButtonClick}
          style={{ padding: 0, width: 'auto', paddingRight: 20 }}>
          <IconComponent name='chevron-left' size={20} />
        </ButtonWithSpinner>
      )}
      {onSearch && (
        <div className='mb-4'>
          <SearchBarSuggestion onSearch={onSearch} entities={[SearchScopeEnum.USER]} />
        </div>
      )}
      <div>
        {RightColumnComponent}
        {loading && <CircularProgress />}
        {!data?.length && !loading && <EmptyData />}
      </div>
    </div>
  );
};
export default React.memo(RightColumn);
