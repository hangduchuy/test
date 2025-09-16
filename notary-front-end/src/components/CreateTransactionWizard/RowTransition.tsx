import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import React from 'react';

type IRowTransitionProps = {
  children: ReactNode;
  animateBackgroundColor?: string;
  transitionDuration?: number;
};

const RowTransition: React.FC<IRowTransitionProps> = ({
  children,
  animateBackgroundColor = '#ffffff00',
  transitionDuration = 0.7,
}) => {
  const rowAnimationProps: React.ComponentProps<typeof motion.div> = {
    initial: { backgroundColor: '#fa8c15' },
    animate: { backgroundColor: animateBackgroundColor },
    transition: { duration: transitionDuration },
  };
  return (
    <motion.div className='rounded-md' {...rowAnimationProps}>
      {children}
    </motion.div>
  );
};

export default RowTransition;
