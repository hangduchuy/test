import { Row } from 'antd';
import React from 'react';

import { LinkStyled, ListItemContentStyled } from './styled';
import type { IListDataProps } from './types';

const ListItem: React.FC<{
  className?: string;
  data: IListDataProps;
  clickSrc?: string;
}> = ({ className, data, clickSrc }) => {
  const { image, name, description } = data;
  const linkProps = clickSrc ? { href: clickSrc } : {};

  return (
    <LinkStyled
      target='_blank'
      {...linkProps}
      className={`gx-user-list gx-card-strip ${className} gx-py-3 gx-px-2  gx-m-0`}>
      <img
        alt={data.name.substring(0, data.name.indexOf('.'))}
        src={image}
        className='gx-avatar-img gx-avatar-img-md gx-my-0 gx-mr-2 gx-border-radius-0'
      />
      <Row className='gx-description gx-m-0' align='middle'>
        <ListItemContentStyled className='h4'>{name}</ListItemContentStyled>
        {description && <p>{description}</p>}
      </Row>
    </LinkStyled>
  );
};

export default ListItem;
