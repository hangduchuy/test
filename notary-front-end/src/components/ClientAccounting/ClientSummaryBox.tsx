import React from 'react';

import SummaryBox from '../SummaryBox';
import type { ISummaryBoxProps } from '../SummaryBox/types';

const ClientSummaryBox: React.FC<ISummaryBoxProps> = ({ mainData, ...props }) => (
  <SummaryBox {...props} title='Receivable from Clients' mainData={mainData} mark='+' mainDataColor='#038FDE' />
);

export default React.memo(ClientSummaryBox);
