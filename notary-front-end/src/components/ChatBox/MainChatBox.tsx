import ButtonWithSpinner from 'components/common/ButtonWithSpinner';
import IconComponent from 'components/common/IconComponent';
import React from 'react';
import type { GeneralFunction } from 'types/common';
import type { IChatRoom } from 'types/messages';

import ChatBoxConversation from './ChatBoxConversation';
import ChatRoomList from './ChatRoomList';

const MainChatBox: React.FC<{
  onChatTrigger: GeneralFunction;
  refetchChatRoomData: GeneralFunction;
  chatRoomData?: IChatRoom[];
  loading?: boolean;
}> = ({ chatRoomData, refetchChatRoomData, onChatTrigger, loading }) => (
  <div className='chatbox'>
    <div className='chatbox-header'>
      <div>Chat</div>
      <div>
        <ButtonWithSpinner height='auto' width='auto' onClick={onChatTrigger} buttonType='text'>
          <div>
            <IconComponent name='chevron-down' />
          </div>
        </ButtonWithSpinner>
      </div>
    </div>
    <div className='chatbox-content'>
      <div className='chatbox-conversation'>
        <ChatBoxConversation loading={loading} refetchChatRoomData={refetchChatRoomData} />
      </div>
      <div className='chatbox-conversation-list'>
        <ChatRoomList refetchChatRoomData={refetchChatRoomData} chatRooms={chatRoomData} />
      </div>
    </div>
  </div>
);

export default React.memo(MainChatBox);
