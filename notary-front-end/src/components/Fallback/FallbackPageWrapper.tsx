import type { FC } from 'react';
import { useEffect } from 'react';

import { usePageFallback } from './usePageFallback';

type FallbackPageWrapperProps = {
  children: any;
};
// Keep the current page rendered as a fallback until the new page is loaded with React.lazy and React.Suspensehe current page ultill
const FallbackPageWrapper: FC<FallbackPageWrapperProps> = ({ children }) => {
  const { onMounted } = usePageFallback();

  useEffect(() => {
    onMounted(children);
  }, [onMounted, children]);

  return children;
};

export default FallbackPageWrapper;
