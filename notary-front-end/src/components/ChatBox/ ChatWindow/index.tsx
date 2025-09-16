import CircularProgress from 'components/CircularProgress';
import ButtonWithSpinner from 'components/common/ButtonWithSpinner';
import IconComponent from 'components/common/IconComponent';
import { InputComponent } from 'components/common/Input';
import JoinAppointmentChat from 'components/Transaction/TransactionMessageTab/AppointmentListInMessageTab/JoinAppointmentChat';
import { newMessagePlaceholderId } from 'constants/messages';
import useWindowSize from 'hooks/useWindowSize';
import { useYupForm } from 'hooks/useYupForm';
import flatten from 'lodash/flatten';
import type { ReactElement } from 'react';
import React, { useMemo } from 'react';
import type { GeneralFunction } from 'types/common';
import { INPUT_TYPE } from 'types/input';
import type { IChatRoom, IMessage } from 'types/messages';
import { mapRight } from 'utils';

import ChatCard from '../ChatBoxConversation/ChatCard';
import { useChatWindowProps } from './hooks';

type FormValues = { chat: string };

const ChatWindow: React.FC<{
  messages?: IMessage[];
  oldMessages?: IMessage[];
  fetchNextPageMessage: GeneralFunction;
  loading?: boolean;
  onChatEnter?: GeneralFunction;
  chatAppointmentId?: string;
  onChatFocus?: GeneralFunction;
  refetchChatRoomData?: GeneralFunction;
  header?: JSX.Element | Element | ReactElement;
  mobileThreshold?: number;
  oldMessageLoading?: boolean;
  chatRoom?: IChatRoom;
  allowJoinChat?: boolean;
  isInChatRoom?: boolean;
  refetchMessageData?: GeneralFunction;
}> = ({
  messages,
  oldMessages,
  fetchNextPageMessage,
  loading,
  onChatEnter,
  chatAppointmentId,
  onChatFocus,
  refetchChatRoomData,
  header,
  mobileThreshold,
  chatRoom,
  oldMessageLoading,
  allowJoinChat,
  isInChatRoom,
  refetchMessageData,
}) => {
  const {
    onChatWindowScroll,
    chatWindowRef,
    onChatEnterDefault,
    onChatFocusDefault,
    chatboxMaxHeight,
    chatHeaderRef,
    chatInputHeight,
    chatImageHeight,
    setChatboxMaxHeight,
    chatContainerRef,
    chatboxImages,
    inputRef,
    formRef,
    onDeleteImageClick,
  } = useChatWindowProps({
    fetchNextPageMessage,
    loading,
    onChatEnter,
    chatAppointmentId,
    onChatFocus,
    messages,
    refetchChatRoomData,
    chatRoom,
    oldMessageLoading,
    oldMessages,
  });

  const { isMobile } = useWindowSize(mobileThreshold);

  const allMessages = useMemo(() => flatten([messages || [], oldMessages || []]), [messages, oldMessages]);

  const { methods, ReactHookForm } = useYupForm<FormValues>({
    defaultValues: { chat: '' },
  });

  return (
    <div
      className='flex size-full flex-col'
      ref={(ref) => {
        if (!chatboxMaxHeight && chatHeaderRef.current && ref) {
          setChatboxMaxHeight(ref.clientHeight - chatInputHeight - chatHeaderRef.current.clientHeight);
        }
        chatContainerRef.current = ref;
      }}>
      {header && (
        <div
          className='border-gray-border border-b'
          ref={(ref) => {
            chatHeaderRef.current = ref;
          }}>
          {header}
        </div>
      )}
      <div
        className='relative flex size-full flex-1 overflow-hidden'
        style={{ paddingBottom: chatInputHeight + (chatboxImages.length > 0 ? chatImageHeight : 0) }}>
        <div
          style={{ maxHeight: mobileThreshold && isMobile ? chatboxMaxHeight || undefined : undefined }}
          className='chatboxes size-full overflow-y-auto p-2'
          onScroll={onChatWindowScroll}
          ref={chatWindowRef}>
          {oldMessageLoading && (
            <div style={{ height: 50 }}>
              <CircularProgress />
            </div>
          )}
          {(!!chatboxMaxHeight || !isMobile) && messages && messages.length > 0 ? (
            <>
              {mapRight(allMessages, (message) => {
                const messageId = message.id || '';
                const isMessageSending = messageId?.includes(newMessagePlaceholderId);
                return <ChatCard isMessageSending={isMessageSending} key={message.id} message={message} />;
              })}
              {allowJoinChat && !isInChatRoom && (
                <div>
                  <JoinAppointmentChat
                    callback={() => {
                      refetchMessageData?.();
                      refetchChatRoomData?.();
                    }}
                    chatRoom={chatRoom}
                  />
                </div>
              )}
            </>
          ) : (
            !loading &&
            !!chatboxMaxHeight &&
            (allowJoinChat && !isInChatRoom ? (
              <div>
                <JoinAppointmentChat
                  callback={() => {
                    refetchMessageData?.();
                    refetchChatRoomData?.();
                  }}
                  chatRoom={chatRoom}
                />
              </div>
            ) : (
              <div className='size-full p-4 text-xl'>No message</div>
            ))
          )}
          {/* loading for first fetch of messages */}
          {!messages && loading && <CircularProgress />}
        </div>
        <div className='chat-input'>
          <ReactHookForm
            formProps={{
              autoComplete: 'off',
            }}
            formRef={formRef}
            onSubmit={onChatEnterDefault}>
            {chatboxImages.length > 0 && (
              <div className='chat-image-container'>
                {chatboxImages.map(([imgId, img]) => {
                  const imgSrc = URL.createObjectURL(img);
                  return (
                    <div className='chat-image mr-4 last:mr-0' key={`${imgId}`}>
                      <div className='close-icon' onClick={() => onDeleteImageClick(imgId)}>
                        x
                      </div>
                      <img src={imgSrc} alt='pasted img' />
                    </div>
                  );
                })}
              </div>
            )}
            <div className='chat-input'>
              <div className='gx-flex-1' ref={inputRef} onFocus={onChatFocusDefault}>
                <InputComponent disabled={allowJoinChat && !isInChatRoom} type={INPUT_TYPE.TEXT} name='chat' />
              </div>
              <ButtonWithSpinner
                onClick={methods.handleSubmit(onChatEnterDefault)}
                htmlType='submit'
                width='auto'
                border='none'
                buttonType='text'>
                <div className='gx-d-flex gx-align-items-center'>
                  <IconComponent name='chat-bubble' />
                </div>
              </ButtonWithSpinner>
            </div>
          </ReactHookForm>
        </div>
      </div>
    </div>
  );
};
export default React.memo(ChatWindow);
