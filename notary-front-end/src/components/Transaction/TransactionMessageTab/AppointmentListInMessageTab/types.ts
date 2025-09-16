import type { ITransaction } from 'services/graphql/_generated_/hooks-types';
import type { GeneralFunction } from 'types/common';
import type { IChatRoom } from 'types/messages';
import type { ICommonUser } from 'types/user';

export type IMessageTabTransaction = Pick<ITransaction, 'id'> & {
  assignedAppointmentSignatories?: ICommonUser[];
};

export type IAppointmentListInMessageTabProps = Partial<{
  transaction: IMessageTabTransaction;
  onAppointmentClick: GeneralFunction;
  selectedChatRoom?: IChatRoom;
  chatRooms: IChatRoom[];
  refetchChatRoom: GeneralFunction;
  loading: boolean;
}>;
