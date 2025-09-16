import { useCallback, useContext } from 'react';

import type { FallbackType } from './FallbackProvider';
import { FallbackContext } from './FallbackProvider';

export const usePageFallback = () => {
  const { updateFallback } = useContext(FallbackContext);

  const onMounted = useCallback(
    (component: FallbackType | undefined) => {
      if (component === undefined) component = null;
      updateFallback(component);
    },
    [updateFallback],
  );

  return { onMounted };
};
