import { Row } from 'antd';
import React from 'react';

import type { IInvoicePaymentProps } from './types';

const PaymentConclusion: React.FC<IInvoicePaymentProps> = ({ invoice }) => (
  <Row justify='end' align='middle' className='gx-mx-0'>
    <span className='gx-font-weight-medium'>Total Paid:</span>
    <span className='invoice-price-number gx-text-primary'>${invoice?.paid}</span>
  </Row>
);

export default React.memo(PaymentConclusion);
