import { Col, Row } from 'antd';
import ListItem from 'components/List/ListItem';
import type { IListDataProps } from 'components/List/types';
import get from 'lodash/get';
import React from 'react';
import type { IDocumentType, IFileType } from 'types/user';

const FileListDrawer: React.FC<{ activeDocument?: IDocumentType }> = ({ activeDocument }) => {
  const files = get(activeDocument, 'files') || [];

  const generateFileList = (file: IFileType, index: number) => {
    // const imgSrc = 'https://www.computerhope.com/jargon/r/random-dice.jpg';
    const imgSrc = file.pipeFrom;
    const sectionData: IListDataProps = {
      image: imgSrc,
      name: file.name,
    };
    return (
      <Col span={24} key={index}>
        <ListItem
          clickSrc={imgSrc}
          data={sectionData}
          className={index < files.length - 1 ? 'gx-border-bottom gx-border-black' : ''}
        />
      </Col>
    );
  };

  return <Row className='gx-m-0 gx-px-3'>{files && files.length > 0 && files.map(generateFileList)}</Row>;
};

export default React.memo(FileListDrawer);
