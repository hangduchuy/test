import { useEffect, useState } from 'react';

const useScrollEventHook = (): boolean => {
  const [isScrollDown, setScrollState] = useState(false);

  useEffect(() => {
    const onScrollUp = () => {
      setScrollState(false);
    };

    const onScrollDown = () => {
      setScrollState(true);
    };

    window.addEventListener('scroll-up', onScrollUp);
    window.addEventListener('scroll-down', onScrollDown);
    return () => {
      window.removeEventListener('scroll-up', onScrollUp);
      window.removeEventListener('scroll-down', onScrollDown);
    };
  }, []);
  return isScrollDown;
};

export default useScrollEventHook;
