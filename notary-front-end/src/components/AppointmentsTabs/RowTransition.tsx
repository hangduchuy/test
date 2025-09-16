import type { MotionStyle, Variants } from 'framer-motion';
import { motion, usePresence } from 'framer-motion';
import type { ReactNode } from 'react';
import React from 'react';

import { CARDS_LIST_PADDING } from './styled';

// Time in seconds
const MINIMIZING_ROW_DURATION = 0.3;
const PUSHING_UP_ROW_DURATION = 0.4;

const RowTransition: React.FC<{ children: ReactNode; enable: boolean | undefined }> = ({
  children,
  enable = false,
}) => {
  const [isPresent, safeToRemove] = usePresence();
  const transition = {
    ease: 'easeInOut',
    duration: MINIMIZING_ROW_DURATION,
    layout: { duration: PUSHING_UP_ROW_DURATION },
  };
  const variants: Variants = {
    initial: { scale: 0 },
    enter: { scale: 1 },
    exit: { scale: 0 },
  };
  const style: MotionStyle = {
    // Remove row from document flow in order to rows below get pushed up simultaneously
    position: isPresent ? 'static' : 'absolute',
    width: isPresent ? 'auto' : `calc(100% - ${CARDS_LIST_PADDING * 2}px)`,
    originX: isPresent ? 0 : 1,
    originY: 0.5,
  };
  return (
    <motion.div
      layout={enable}
      initial='initial'
      animate='enter'
      exit='exit'
      variants={enable ? variants : {}}
      style={enable ? style : {}}
      transition={transition}
      onAnimationComplete={() => !isPresent && safeToRemove()}>
      {children}
    </motion.div>
  );
};

export default RowTransition;
