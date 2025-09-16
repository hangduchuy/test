import { useApolloClient, useMutation } from '@apollo/client';
import { Tooltip } from 'antd';
import ButtonWithSpinner from 'components/common/ButtonWithSpinner';
import IconComponent from 'components/common/IconComponent';
import ROUTES from 'constants/route';
import { useQueryGetTransaction } from 'hooks/apollo/queries/Transactions/useGetTransaction';
import type { SyntheticEvent } from 'react';
import React from 'react';
import { useHistory } from 'react-router';
import { CREATE_TRANSACTION } from 'services/graphql/mutations/transactions';
import { GET_TRANSACTION } from 'services/graphql/queries/transactions.query';
import type { ITransaction } from 'types/transaction';
import { defaultNotification, getLink } from 'utils';

const CloneTransactionButton: React.FC<{ cloneTransactionId?: string; cloneTransaction?: ITransaction }> = ({
  cloneTransactionId,
  cloneTransaction,
}) => {
  const history = useHistory();
  const client = useApolloClient();
  const [createTransaction, { loading }] = useMutation<{ createTransactionEntity: ITransaction }>(CREATE_TRANSACTION);

  const { data } = useQueryGetTransaction({
    skip: !cloneTransactionId,
    variables: {
      id: cloneTransactionId,
    },
  });
  const cloneTransactionFromQuery = data?.findOneTransactionEntity;

  React.useEffect(() => {
    if (cloneTransaction) {
      client.writeQuery({
        query: GET_TRANSACTION,
        data: {
          findOneTransactionEntity: cloneTransaction,
        },
      });
    }
  }, [client]);

  const onCloneTransactionClick = async (e: SyntheticEvent) => {
    e.stopPropagation();
    if (!cloneTransactionFromQuery) return;

    const clonedAppointments = cloneTransactionFromQuery.appointments?.map((appointment) => {
      /* eslint-disable-next-line @typescript-eslint/no-unused-vars */
      const { id, notary, assignments, status, fileIds, files, ...restAppointment } = appointment;
      return restAppointment;
    });

    const newTransactionByClone = {
      reference: cloneTransactionFromQuery.reference,
      description: cloneTransactionFromQuery.description,
      signatories: cloneTransactionFromQuery.assignedAppointmentSignatories,
      transactionType: cloneTransactionFromQuery.transactionType.id,
      appointments: clonedAppointments,
    };

    try {
      const result = await createTransaction({ variables: { doc: newTransactionByClone } });
      const newTransactionId = result?.data?.createTransactionEntity.id;
      history.push({
        pathname: getLink(ROUTES.TRANSACTION_DETAIL, { id: newTransactionId || '' }),
      });
    } catch (err) {
      console.log('ERROR', err);
      defaultNotification({ failure: 'Cloning transaction failed! Please try again' });
    }
  };
  return (
    <Tooltip title='Clone this transaction'>
      <div className='gx-d-inline-block'>
        <ButtonWithSpinner
          isLoading={loading}
          onClick={onCloneTransactionClick}
          bgColorOnHover='transparent'
          borderColorOnHover='transparent'
          buttonType='text'
          width='auto'
          height='18px'>
          <IconComponent name='copy' color='#038fdd' />
        </ButtonWithSpinner>
      </div>
    </Tooltip>
  );
};

export default React.memo(CloneTransactionButton);
