import { Col, Divider, Popover, Row } from 'antd';
import CardActionButtonContainer from 'components/AppointmentsTabs/CardActionButtonContainer';
import ButtonWithSpinner from 'components/common/ButtonWithSpinner';
import { TextOnlyStyled } from 'components/styled';
import TextReadMore from 'components/TextReadMore';
import React from 'react';
import type { Negotiation } from 'types/negotiation';
import { NegotiationStatus } from 'types/negotiation';
import { formatCurrency } from 'utils';

const NegotiationReviewPopover: React.FC<{
  negotiation: Negotiation;
  isLoading?: boolean;
  handleAcceptNegotiation: () => void;
  handleRejectNegotiation: () => void;
  setIsOpenNegotiationModal: (value: boolean) => void;
}> = ({ negotiation, isLoading, handleAcceptNegotiation, handleRejectNegotiation, setIsOpenNegotiationModal }) => (
  <Popover
    overlayClassName='gx-popover-horizantal max-w-md'
    placement='left'
    content={
      <div className='flex w-full md:flex-col'>
        {negotiation.status === NegotiationStatus.ACCEPTED ? (
          <>
            <CardActionButtonContainer single>
              <div className='text-primary-color font-semibold'>YOUR PARTNER ACCEPTED THE DEAL</div>
            </CardActionButtonContainer>
            <CardActionButtonContainer single>
              <span className='text-primary-color'>Price: </span>
              <span
                style={{
                  color: '#81D742',
                }}>
                {formatCurrency(negotiation.desiredPrice)}
              </span>
            </CardActionButtonContainer>
          </>
        ) : (
          <>
            <CardActionButtonContainer single>
              <div className='text-primary-color font-semibold'>NEGOTIATION REVIEW</div>
            </CardActionButtonContainer>
            <CardActionButtonContainer single>
              <span className='text-primary-color'>Expect:</span> {formatCurrency(negotiation.desiredPrice)}
            </CardActionButtonContainer>
            <CardActionButtonContainer single>
              <span className='text-primary-color'>Message: </span>
              <span
                style={{
                  color: '#2A3037',
                }}>
                <TextReadMore text={negotiation.message} maxLength={100} />
              </span>
            </CardActionButtonContainer>
          </>
        )}
        <Divider />
        <Row className='gx-m-0' align='middle'>
          <Col className='gx-p-0  gx-text-center' flex={1}>
            <ButtonWithSpinner
              buttonType='text'
              width='100%'
              color='#81D742'
              spinnerColor='#81D742'
              isLoading={isLoading}
              onClick={(e) => {
                e.stopPropagation();
                handleAcceptNegotiation();
              }}>
              Accept
            </ButtonWithSpinner>
          </Col>
          {negotiation.status !== NegotiationStatus.ACCEPTED && (
            <Col className='gx-pr-0 gx-pl-1' flex={1}>
              <ButtonWithSpinner
                buttonType='text'
                width='100%'
                color='#038fde'
                spinnerColor='#038fde'
                isLoading={isLoading}
                onClick={(e) => {
                  e.stopPropagation();
                  setIsOpenNegotiationModal(true);
                }}>
                Negotiate
              </ButtonWithSpinner>
            </Col>
          )}
          <Col className='gx-pr-0 gx-pl-1' flex={1}>
            <ButtonWithSpinner
              buttonType='text'
              width='100%'
              color='red'
              spinnerColor='red'
              colorOnHover='#fe746f'
              isLoading={isLoading}
              onClick={(e) => {
                e.stopPropagation();
                handleRejectNegotiation();
              }}>
              Decline
            </ButtonWithSpinner>
          </Col>
        </Row>
      </div>
    }>
    <TextOnlyStyled className='gx-m-0 gx-text-center cursor-default font-semibold hover:opacity-80' $color='#28aaeb'>
      Review Negotiation
    </TextOnlyStyled>
  </Popover>
);

export default React.memo(NegotiationReviewPopover);
