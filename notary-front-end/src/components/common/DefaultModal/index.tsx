import { Col, Row } from 'antd';
import type { ModalProps } from 'antd/lib/modal/Modal';
import Modal from 'antd/lib/modal/Modal';
import type { ReactElement } from 'react';
import React from 'react';

const DefaultModal: React.FC<{ props: ModalProps; children: ReactElement }> = ({ children, props }) => (
  <Modal
    // maskClosable={false}
    centered
    footer={null}
    style={{
      maxHeight: '100%',
      // padding: 0,
    }}
    bodyStyle={{
      padding: '16px',
      maxHeight: '80vh',
      overflow: 'auto',
      // eslint-disable-next-line react/destructuring-assignment
      ...props.bodyStyle,
    }}
    // FIXME: The following line will cause the bodyStyle to be OVERRIDDEN by the outside props.BodyStyle, it's NOT merging anything.
    // Due to dependency complexities and the negative margin, putting in before bodyStyle causes some horizontal overflow problems on some modals.
    // I will just leave a warning for the time being
    {...props}>
    <Row align='middle' justify='center'>
      <Col span={24}>{children}</Col>
    </Row>
  </Modal>
);
export default React.memo(DefaultModal);
