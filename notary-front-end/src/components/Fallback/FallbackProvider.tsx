import CircularProgress from 'components/CircularProgress';
import NProgress from 'nprogress';
import type { ReactNode } from 'react';
import { createContext, Suspense, useCallback, useEffect, useState } from 'react';
import React from 'react';

export type FallbackType = NonNullable<React.ReactNode> | null;

export type FallbackContextType = {
  updateFallback: (fallback: FallbackType) => void;
};

export const FallbackContext = createContext<FallbackContextType>({
  updateFallback: () => {},
});

type FallbackProviderProps = {
  children: ReactNode;
};
const LazyLoad = () => {
  useEffect(() => {
    NProgress.start();

    return () => {
      NProgress.done();
    };
  }, []);

  return null;
};
export const FallbackProvider = ({ children }: FallbackProviderProps) => {
  const [fallback, setFallback] = useState<FallbackType>(() => <CircularProgress />);

  const updateFallback = useCallback((fallbackElement: FallbackType) => {
    setFallback(() => fallbackElement);
  }, []);

  return (
    <FallbackContext.Provider value={{ updateFallback }}>
      <Suspense
        fallback={
          <>
            {fallback}
            <LazyLoad />
          </>
        }>
        {children}
      </Suspense>
    </FallbackContext.Provider>
  );
};
