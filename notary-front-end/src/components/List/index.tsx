import { Col, Row } from 'antd';
import React from 'react';

import ListItem from './ListItem';
import type { IListProps } from './types';

const List: React.FC<IListProps> = ({ data }) => (
  <div className='gx-main-content gx-pb-sm-4'>
    <Row>
      <Col span={24}>
        {data.map((d) => (
          <ListItem key={Math.random()} data={d} className='gx-card-strip' />
        ))}
      </Col>
    </Row>
  </div>
);

export default React.memo(List);
