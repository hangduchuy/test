import { Modal } from 'antd';
import ButtonWithSpinner from 'components/common/ButtonWithSpinner';
import DefaultAvatar from 'components/common/DefaultAvatar';
import IconComponent from 'components/common/IconComponent';
import deviceSizes from 'constants/deviceSizes';
import { useChatRoomData } from 'hooks/useMessagesRelatedProps';
import useWindowSize from 'hooks/useWindowSize';
import React, { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import SelectedAppointmentContactAction from 'redux/selected-contact/selected-contact.action';
import SelectedAppointmentContactSelectors from 'redux/selected-contact/selected-contact.selectors';

import MainChatBox from './MainChatBox';

const ChatBox: React.FC = () => {
  const { isMobile } = useWindowSize(deviceSizes.numbers.sm);
  const dispatch = useDispatch();
  const selectedAppointmentContact = useSelector(SelectedAppointmentContactSelectors.selectAppointmentContact);
  const selectedAppointmentContactId = selectedAppointmentContact.id;

  const {
    chatRoomData,
    // chatRoomLoading,
    refetchChatRoomData,
    totalUnreadMessages,
    subscribeToMessagesForUpdateChatRoom,
  } = useChatRoomData();

  const isChatboxActive = selectedAppointmentContact.active;
  const isChatConversationSelected = selectedAppointmentContactId;

  useEffect(() => {
    const unsubMessage = subscribeToMessagesForUpdateChatRoom();
    return () => {
      unsubMessage();
    };
  }, []);

  const onChatTrigger = useCallback(() => {
    dispatch(SelectedAppointmentContactAction.setSelectedAppointmentContact({ active: !isChatboxActive }));
  }, [isChatboxActive]);

  useEffect(() => {
    if (selectedAppointmentContact.chatRoom) {
      const newChatRoom = chatRoomData.find((cR) => cR.id === selectedAppointmentContactId);
      if (newChatRoom)
        {dispatch(SelectedAppointmentContactAction.setSelectedAppointmentContact({ chatRoom: newChatRoom }));}
    }
  }, [chatRoomData]);

  return (
    <>
      <div className={!isMobile && isChatboxActive ? undefined : 'gx-d-none'}>
        <MainChatBox
          refetchChatRoomData={refetchChatRoomData}
          chatRoomData={chatRoomData}
          onChatTrigger={onChatTrigger}
          // fetchMoreMessage={fetchMoreMessage}
        />
      </div>
      <Modal
        wrapClassName='gx-overflow-y-hidden'
        className={`chatbox-modal ${isChatConversationSelected ? 'conversation-active' : ''}`}
        visible={isChatboxActive && isMobile}
        title={null}
        closable={false}
        footer={null}>
        <MainChatBox
          refetchChatRoomData={refetchChatRoomData}
          chatRoomData={chatRoomData}
          onChatTrigger={onChatTrigger}
        />
      </Modal>
      <div className={`chat-footer-button ${!isMobile && !isChatboxActive ? '' : 'gx-d-none'}`}>
        <ButtonWithSpinner width='100%' rounded={false} onClick={onChatTrigger}>
          <div className='gx-d-flex gx-align-items-center'>
            <IconComponent
              style={{ transform: 'rotateY(180deg)' }}
              className='gx-mr-1'
              name='chat'
              color='038fde'
              size={13}
            />
            <span>Chat</span>
          </div>
        </ButtonWithSpinner>
        {!!totalUnreadMessages && (
          <div className='unread-message-count'>
            <DefaultAvatar bgColor='red'>{totalUnreadMessages}</DefaultAvatar>
          </div>
        )}
      </div>
    </>
  );
};

export default ChatBox;
