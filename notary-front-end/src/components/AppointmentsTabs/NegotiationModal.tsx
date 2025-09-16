import { DollarOutlined } from '@ant-design/icons';
import { Input } from 'antd';
import React, { useState } from 'react';
import type { GeneralFunction } from 'types/common';

import { ButtonWrapper, DealButton, ExpectPriceInput, NotaryDealOptionText } from './styled';

const NegotiationModal: React.FC<{
  handleNegotiate?: (price: number, message?: string) => Promise<void>;
  handleCancel?: GeneralFunction;
}> = ({ handleCancel, handleNegotiate }) => {
  const [proposedPrice, setProposePrice] = useState<number>(0);
  const [message, setMessage] = useState<string>('');

  const handlePriceChange = (price: number) => {
    setProposePrice(price);
  };

  const handleMessageChange = (text: string) => {
    setMessage(text);
  };

  return (
    <div>
      <NotaryDealOptionText style={{ marginTop: 0 }}>
        <p>Proposed price:</p>
      </NotaryDealOptionText>
      <ExpectPriceInput
        type='number'
        min={0}
        prefix={<DollarOutlined />}
        value={proposedPrice}
        onChange={(e) => {
          handlePriceChange(+e.target.value);
        }}
      />
      <NotaryDealOptionText>
        <p>Leave some convincing reasons to notary:</p>
      </NotaryDealOptionText>
      <Input.TextArea
        placeholder='I kindly request you to consider my proposed price, which I believe is a fair reflection of the quality and value offered. I genuinely value our partnership and trust that we can reach a mutually agreeable price that benefits both of us.'
        value={message}
        showCount
        maxLength={400}
        autoSize={{ minRows: 10 }}
        style={{ resize: 'none' }}
        onChange={(e) => {
          handleMessageChange(e.target.value);
        }}
      />
      <ButtonWrapper>
        <DealButton
          type='primary'
          onClick={() => {
            handleNegotiate?.(proposedPrice, message);
          }}>
          Negotiate
        </DealButton>
        <DealButton
          type='ghost'
          danger
          onClick={() => {
            handleCancel?.();
          }}>
          Cancel
        </DealButton>
      </ButtonWrapper>
    </div>
  );
};

export default React.memo(NegotiationModal);
