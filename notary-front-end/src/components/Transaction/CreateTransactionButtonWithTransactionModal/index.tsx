import { Button, Modal } from 'antd';
import CreateTransactionWizard from 'components/CreateTransactionWizard';
import { AddIconStyled, InviteButtonContainerStyled } from 'components/styled';
import breakpoints from 'constants/breakpoints';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import React, { useCallback, useEffect, useState } from 'react';
import type { ILocation } from 'types/location';

const unloadCallback = (event: BeforeUnloadEvent) => {
  event.preventDefault();
  // eslint-disable-next-line no-param-reassign
  event.returnValue = '';
  return '';
};

type ICreateTransactionButtonWithTransactionModalProps = {
  loading?: boolean;
  locations?: ILocation[];
};

const CreateTransactionButtonWithTransactionModal: React.FC<ICreateTransactionButtonWithTransactionModalProps> = ({
  locations,
  loading,
}) => {
  const [transactionFormModalVisible, setTransactionFormModalVisible] = useState(false);
  const [breakpoint, setBreakpoint] = useState(breakpoints.lg);

  const { mainLocation } = useCurrentLoggedInUser();

  const onCreateTransactionButtonClick = useCallback(() => {
    setTransactionFormModalVisible(true);
  }, []);

  const closeTransactionModal = () => {
    setTransactionFormModalVisible(false);
  };

  useEffect(() => {
    if (transactionFormModalVisible) {
      window.addEventListener('beforeunload', unloadCallback);
    } else {
      window.removeEventListener('beforeunload', unloadCallback);
    }
  }, [transactionFormModalVisible]);

  useEffect(() => () => window.removeEventListener('beforeunload', unloadCallback), []);

  const resizeModal = () => {
    setBreakpoint(breakpoints.xs);
  };
  return (
    <>
      <Modal
        bodyStyle={{
          padding: 0,
          height: 'fit-content',
          overflow: 'auto',
        }}
        closable={false}
        visible={transactionFormModalVisible}
        centered
        width={breakpoint}
        title={null}
        footer={null}>
        <CreateTransactionWizard
          isLoadingNecessaryData={loading}
          closeModal={closeTransactionModal}
          locations={locations}
          callbacks={{
            onSubmittingData: resizeModal,
          }}
        />
      </Modal>
      <div>
        <Button
          className='gx-pulse-effect gx-m-0'
          type='primary'
          onClick={onCreateTransactionButtonClick}
          disabled={!mainLocation}>
          <InviteButtonContainerStyled>
            <AddIconStyled> + </AddIconStyled>
            <span>Transaction</span>
          </InviteButtonContainerStyled>
        </Button>
      </div>
    </>
  );
};

export default React.memo(CreateTransactionButtonWithTransactionModal);
