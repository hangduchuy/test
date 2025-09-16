import type { ReactNode } from 'react';
import React, { useEffect, useMemo, useState } from 'react';
import ReactDOM from 'react-dom';

type IPortalProps = {
  containerQuerySelector: string;
  children: ReactNode;
  disablePortal?: boolean;
};

const Portal: React.FC<IPortalProps> = ({ containerQuerySelector, children, disablePortal = false }) => {
  const [containerElement, setContainerElement] = useState<Element | null>(null);
  useEffect(() => {
    const selectedElement = containerQuerySelector ? document.querySelector(containerQuerySelector) : null;
    setContainerElement(selectedElement);
  }, [containerQuerySelector]);

  const childrenWithPortal = useMemo(
    () => (containerElement ? ReactDOM.createPortal(children, containerElement) : null),
    [children, containerElement],
  );

  if (disablePortal) {
    // Convert ReactNode to ReactElement to satisfy type check
    return <>{children}</>;
  }
  return childrenWithPortal;
};

export default React.memo(Portal);
