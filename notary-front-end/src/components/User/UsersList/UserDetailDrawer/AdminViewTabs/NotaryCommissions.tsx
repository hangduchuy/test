import { DocumentCardContainerStyled, InfoTextStyled } from 'components/User/UsersList/UserDetailDrawer/styled';
import React from 'react';
import { NotaryDocumentType } from 'types/profile';
import type { ITabDetailCommonProps } from 'types/UserTable';

import CommonFileCard from './CommonFileCard';

const NotaryCommissions: React.FC<ITabDetailCommonProps> = ({ user, setActiveDocument }) => {
  const { documents } = user;
  if (!documents || documents.length === 0) return <InfoTextStyled>No documents</InfoTextStyled>;
  return (
    <div>
      {documents?.reduce((acc, doc) => {
        const { type, id } = doc;
        if (type !== NotaryDocumentType.COMMISSION) return acc;
        acc.push(
          <DocumentCardContainerStyled key={id}>
            <CommonFileCard
              onClick={() => {
                setActiveDocument?.(doc);
              }}
              key={id}
              document={doc}
            />
          </DocumentCardContainerStyled>,
        );
        return acc;
      }, [] as JSX.Element[])}
    </div>
  );
};

export default React.memo(NotaryCommissions);
