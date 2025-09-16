/* eslint-disable @typescript-eslint/no-unused-vars */
import type { SyntheticEvent } from 'react';
import React, { useCallback, useState } from 'react';

import { ExpandButton, LongListWrapper } from '../styled';

const LongList: React.FC<{ listLength: number; children: any }> = ({ listLength, children }) => {
  const [expandList, setExpandList] = useState(false);

  const handleToggleList = useCallback((e: SyntheticEvent) => {
    e.stopPropagation();
    setExpandList((prevToggle) => !prevToggle);
  }, []);
  // temporary disable the expand button
  return (
    <div>
      <LongListWrapper toggle={expandList}>{children}</LongListWrapper>
      {listLength > 5 && false && (
        <ExpandButton onClick={(e) => handleToggleList(e)}>{expandList ? 'Show less' : 'Show more'}</ExpandButton>
      )}
    </div>
  );
};

export default React.memo(LongList);
