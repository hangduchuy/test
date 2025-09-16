/* eslint-disable react/destructuring-assignment */
import { Modal as ModalAntd } from 'antd';
import type { ModalProps } from 'antd/lib/modal';
import type { CSSProperties } from 'react';
import React from 'react';

const Modal: React.FC<ModalProps & { contentStyle?: CSSProperties }> = (props) => (
  <ModalAntd
    centered
    footer={null}
    style={{
      maxHeight: '100%',
    }}
    bodyStyle={{ padding: 0 }}
    {...props}>
    <div
      style={{
        padding: '16px 24px',
        ...props.contentStyle,
      }}>
      {props.children}
    </div>
  </ModalAntd>
);

export default Modal;
