import { DollarOutlined, RollbackOutlined } from '@ant-design/icons';
import { NOTARY_DEAL_OPTION, NOTARY_DEAL_OPTION_EXTRA_CONTENT } from 'constants/appointment';
import debounce from 'lodash/debounce';
import type { FC } from 'react';
import React, { useState } from 'react';
import { AssignmentNotaryStatus } from 'types/appointmentAssignments';
import type { GeneralFunction } from 'types/common';
import { defaultNotification } from 'utils';

import {
  ButtonWrapper,
  DealButton,
  DealTitle,
  ExpectPriceInput,
  NotaryDealContainer,
  NotaryDealNote,
  NotaryDealOptionSelect,
  NotaryDealOptionText,
  ReportReason,
} from './styled';

const NotaryRejectModal: FC<{
  closeHandler?: GeneralFunction;
  rejectAppointmentClick?: GeneralFunction;
  negotiateAppointmentClick?: (price: number, message?: string) => void;
}> = ({ closeHandler, rejectAppointmentClick, negotiateAppointmentClick }) => {
  const [reason, setReason] = useState('');
  const [step, setStep] = useState(1);
  const [note, setNote] = useState('');
  const [expectPrice, setExpectPrice] = useState(0);

  const handleSelectReason = (value: any) => {
    if (step === 1) {
      setReason(value);
    }
  };

  const handleNote = debounce((value) => {
    setNote(value);
  }, 300);

  const handlePrice = debounce((value) => {
    setExpectPrice(value);
  }, 300);

  const handleSend = (type: string) => {
    const reasonString = reason === NOTARY_DEAL_OPTION.OTHER ? note : reason;
    const message = [reasonString].join('');

    if (type === AssignmentNotaryStatus.REJECTED) {
      rejectAppointmentClick?.(message);
      closeHandler?.();
      return;
    }

    if (expectPrice < 0) {
      defaultNotification({ failure: 'The price must larger than 0' });
      return;
    }

    // handle notary negotiate
    negotiateAppointmentClick?.(Number(expectPrice), message);
    closeHandler?.();
  };

  const renderReportBody = () => {
    switch (step) {
      case 1:
        return (
          <NotaryDealContainer>
            <NotaryDealOptionText
              dangerouslySetInnerHTML={{
                __html: `When you reject an appointment, lets the clients know about the reason. Does something in this appointment not satisfied to you? If you think it can negotiable, please tell us more.`,
              }}
            />
            <NotaryDealOptionSelect
              value={reason.length > 0 ? reason : undefined}
              placeholder='Select a reason'
              onChange={handleSelectReason}>
              {Object.values(NOTARY_DEAL_OPTION).map((option) => (
                <ReportReason value={option} key={option}>
                  {option}
                </ReportReason>
              ))}
            </NotaryDealOptionSelect>
            <ButtonWrapper>
              <DealButton onClick={() => setStep(2)} disabled={reason === ''} type='primary'>
                Next
              </DealButton>
            </ButtonWrapper>
          </NotaryDealContainer>
        );
      case 2:
        return (
          <NotaryDealContainer>
            <RollbackOutlined
              onClick={() => setStep(1)}
              className='mr-2'
              style={{ color: '#038fde', fontSize: '18px' }}
            />
            <DealTitle>{reason}</DealTitle>
            {reason === NOTARY_DEAL_OPTION.OTHER ? (
              <>
                <NotaryDealOptionText
                  className='mb-20'
                  dangerouslySetInnerHTML={{
                    __html: 'Please type the reason why you reject this appointment',
                  }}
                />
                <NotaryDealNote onChange={(e) => handleNote(e.target.value)} />
              </>
            ) : null}
            <NotaryDealOptionText
              className='mb-20'
              dangerouslySetInnerHTML={{
                __html: (NOTARY_DEAL_OPTION_EXTRA_CONTENT as any)[reason],
              }}
            />
            <ExpectPriceInput
              type='number'
              min='0'
              prefix={<DollarOutlined />}
              onChange={(e) => handlePrice(e.target.value)}
            />
            <ButtonWrapper>
              <DealButton
                onClick={() => handleSend(AssignmentNotaryStatus.NEGOTIATED)}
                disabled={!expectPrice}
                type='primary'>
                Negotiate
              </DealButton>
              <DealButton
                onClick={() => handleSend(AssignmentNotaryStatus.REJECTED)}
                disabled={!!expectPrice}
                type='ghost'
                danger>
                Reject
              </DealButton>
            </ButtonWrapper>
          </NotaryDealContainer>
        );
      default:
        return <></>;
    }
  };

  return renderReportBody();
};
export default NotaryRejectModal;
