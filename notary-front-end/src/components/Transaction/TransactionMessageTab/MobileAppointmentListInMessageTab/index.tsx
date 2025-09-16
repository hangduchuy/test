import CircularProgress from 'components/CircularProgress';
import DefaultAvatar from 'components/common/DefaultAvatar';
import { DEFAULT_FORMAT_DATE_INPUT_US } from 'constants/days';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import moment from 'moment';
import React from 'react';

import type { IAppointmentListInMessageTabProps } from '../AppointmentListInMessageTab/types';
import { checkUserIsInChatRoom } from '../hooks';

const MobileAppointmentListInMessageTab: React.FC<IAppointmentListInMessageTabProps> = ({
  // transaction,
  loading,
  onAppointmentClick,
  selectedChatRoom,
  chatRooms,
}) => {
  const userId = useCurrentLoggedInUser().id;
  return (
    <div
      className={`border-gray-border absolute left-0 top-0 z-10 block size-full border-t bg-white transition-all md:hidden ${
        selectedChatRoom ? '-left-full' : 'left-0'
      }`}>
      {loading ? (
        <CircularProgress />
      ) : (
        chatRooms?.map((chatRoom) => {
          const { appointment } = chatRoom;
          if (!appointment) return null;
          const appointmentId = appointment.id;
          const appoinmentDate = moment(appointment.date).format(DEFAULT_FORMAT_DATE_INPUT_US).toString();
          return (
            <div
              key={appointmentId}
              onClick={() => {
                onAppointmentClick?.(chatRoom);
              }}
              className='conversation-card space-between border-gray-border flex items-center border-b !p-0'>
              <div className='flex flex-1 items-center p-5'>
                Appointment {appoinmentDate}
                {chatRoom?.unreadMessagesCount && checkUserIsInChatRoom(userId, chatRoom) ? (
                  <div className='ml-2'>
                    <DefaultAvatar bgColor='red'>{chatRoom.unreadMessagesCount}</DefaultAvatar>
                  </div>
                ) : (
                  ''
                )}
              </div>
            </div>
          );
        })
      )}
      {(chatRooms?.length || 0) === 0 && <div className='p-5'>No Appointment thread </div>}
    </div>
  );
};
export default React.memo(MobileAppointmentListInMessageTab);
