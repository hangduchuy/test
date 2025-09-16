import { useMutation } from '@apollo/client';
import ButtonWithSpinner from 'components/common/ButtonWithSpinner';
import { ERRORS } from 'constants/notify';
import React, { useState } from 'react';
import SweetAlert from 'react-bootstrap-sweetalert';
import { LEAVE_CHAT } from 'services/graphql/mutations/chatRoom';
import type { GeneralFunction } from 'types/common';
import type { IChatRoom } from 'types/messages';
import { defaultNotification } from 'utils';

const LeaveAppointmentChat: React.FC<{ chatRoom?: IChatRoom; callback?: GeneralFunction }> = ({
  chatRoom,
  callback,
}) => {
  const [alertVisible, setAlertVisible] = useState(false);

  const [leaveChatRoom] = useMutation(LEAVE_CHAT);

  const confirmLeaveChatRoom = async () => {
    try {
      await leaveChatRoom({
        variables: {
          roomId: chatRoom?.id,
        },
      });
      // defaultNotification({success: "Leave"})
      callback?.();
    } catch (err) {
      defaultNotification({ failure: ERRORS.DEFAULT_MUTATION_ERROR });
    } finally {
      setAlertVisible(false);
    }
  };
  const onLeaveAppointmentButtonClick = () => {
    setAlertVisible(true);
  };
  const hideLeaveAppointmentAlert = () => {
    setAlertVisible(false);
  };
  return (
    <div>
      <SweetAlert
        show={alertVisible}
        warning
        showCancel
        confirmBtnText='Leave'
        confirmBtnBsStyle='info'
        cancelBtnText='Cancel'
        title='Leave this appointment thread?'
        onConfirm={confirmLeaveChatRoom}
        onCancel={hideLeaveAppointmentAlert}
        focusConfirmBtn
      />
      <ButtonWithSpinner
        buttonType='text'
        onClick={onLeaveAppointmentButtonClick}
        color='#FF0000'
        width='auto'
        style={{ padding: 0, marginTop: 12 }}>
        Leave Notary Chat
      </ButtonWithSpinner>
    </div>
  );
};

export default React.memo(LeaveAppointmentChat);
