import { Button } from 'antd';
import { AddIconStyled, InviteButtonContainerStyled } from 'components/styled';
import React from 'react';
import { useTranslation } from 'react-i18next';
import type { GeneralFunction } from 'types/common';

const CreateUserButton: React.FC<{ onAddUserButtonClick: GeneralFunction }> = ({ onAddUserButtonClick }) => {
  const { t } = useTranslation();

  return (
    <Button style={{ width: 75 }} className='gx-pulse-effect gx-m-0' type='primary' onClick={onAddUserButtonClick}>
      <InviteButtonContainerStyled>
        <AddIconStyled> + </AddIconStyled>
        <span>{t('appModule.user')}</span>
      </InviteButtonContainerStyled>
    </Button>
  );
};

export default React.memo(CreateUserButton);
