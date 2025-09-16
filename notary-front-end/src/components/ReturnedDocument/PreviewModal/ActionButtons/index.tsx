import { DownloadOutlined, ExportOutlined } from '@ant-design/icons';
import { Button, Tooltip } from 'antd';
import type { ILinkedDocumentActions } from 'components/common/LinkedDocument/types';
import type { FC, MouseEventHandler, ReactElement } from 'react';
import React from 'react';

import { ActionButtonsContainer } from './styled';

type ActionButtonProps = { children: ReactElement; onClick: MouseEventHandler<HTMLButtonElement>; tooltip: string };
const ActionButton: FC<ActionButtonProps> = ({ children, onClick, tooltip }) => (
  <Tooltip title={tooltip}>
    <Button style={{ margin: '0' }} type='default' shape='circle' onClick={onClick}>
      {children}
    </Button>
  </Tooltip>
);

const ActionButtons: FC<ILinkedDocumentActions> = ({ clickDownloadHandler, clickViewHandler }) => (
  <ActionButtonsContainer>
    <ActionButton tooltip='Open in new tab' onClick={clickViewHandler as any}>
      <ExportOutlined style={{ fontSize: 20 }} />
    </ActionButton>

    <ActionButton tooltip='Download' onClick={clickDownloadHandler as any}>
      <DownloadOutlined style={{ fontSize: 20 }} />
    </ActionButton>
  </ActionButtonsContainer>
);

export default ActionButtons;
