import { Col, Divider, Popover, Row } from 'antd';
import CardActionButtonContainer from 'components/AppointmentsTabs/CardActionButtonContainer';
import ButtonWithSpinner from 'components/common/ButtonWithSpinner';
import { TextOnlyStyled } from 'components/styled';
import React from 'react';
import type { Negotiation } from 'types/negotiation';
import { formatCurrency } from 'utils';

const AcceptanceReviewPopover: React.FC<{
  isLoading: boolean;
  negotiation: Negotiation;
  handleAcceptNegotiation: () => void;
  handleRejectNegotiation: () => void;
}> = ({ negotiation, isLoading, handleAcceptNegotiation, handleRejectNegotiation }) => (
  <Popover
    overlayClassName='gx-popover-horizantal'
    placement='left'
    // overlayStyle={{ whiteSpace: 'pre-line' }}
    content={
      <div className='flex md:flex-col'>
        <CardActionButtonContainer single>
          <div className='text-primary-color font-semibold'>ACCEPT REVIEW</div>
        </CardActionButtonContainer>
        <CardActionButtonContainer single color='FF0000'>
          <p className='m-0 mt-1'>
            Price: <span className='text-primary-color'>{formatCurrency(negotiation.desiredPrice)}</span>
          </p>
          <p className='m-0 mt-1'>
            Notary has already accepted your request to schedule this appointment.
            <br /> Please take a moment to review the details.
          </p>
        </CardActionButtonContainer>
        <Divider />
        <Row className='gx-m-0' align='middle'>
          <Col className='gx-p-0  gx-text-center' span={12}>
            <ButtonWithSpinner
              buttonType='text'
              width='100%'
              color='#81D742'
              spinnerColor='#81D742'
              isLoading={isLoading}
              onClick={() => {
                handleAcceptNegotiation();
              }}>
              Accept
            </ButtonWithSpinner>
          </Col>
          <Col className='gx-pr-0 gx-pl-1' span={12}>
            <ButtonWithSpinner
              buttonType='text'
              width='100%'
              color='red'
              spinnerColor='red'
              isLoading={isLoading}
              className='hover:opacity-70'
              onClick={() => {
                handleRejectNegotiation();
              }}>
              Reject
            </ButtonWithSpinner>
          </Col>
        </Row>
      </div>
    }>
    <TextOnlyStyled className='gx-m-0 gx-text-center cursor-default font-semibold' $color='green'>
      Accept Review
    </TextOnlyStyled>
  </Popover>
);

export default React.memo(AcceptanceReviewPopover);
