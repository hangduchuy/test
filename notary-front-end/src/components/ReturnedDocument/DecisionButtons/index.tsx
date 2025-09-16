import { TextOnlyButtonStyled } from 'components/Transaction/styled';
import React from 'react';

import { ACCEPT_COLOR, REJECT_COLOR } from '../PreviewModal/constants';
import type { IDecisionButtonProps } from '../types';

const DecisionButtons: React.FC<IDecisionButtonProps> = ({ clickAcceptHandler, clickRejectHandler }) => (
  <div className='flex gap-2'>
    <TextOnlyButtonStyled $color={ACCEPT_COLOR} onClick={clickAcceptHandler}>
      Accept
    </TextOnlyButtonStyled>
    <TextOnlyButtonStyled $color={REJECT_COLOR} onClick={clickRejectHandler}>
      Reject
    </TextOnlyButtonStyled>
  </div>
);

export default React.memo(DecisionButtons);
