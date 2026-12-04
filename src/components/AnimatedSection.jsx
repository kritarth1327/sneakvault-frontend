import React from 'react';
import { motion } from 'framer-motion';

const AnimatedSection = ({ children, className = "", delay = 0, direction = 'up' }) => {
  const getInitialOffset = () => {
    switch (direction) {
      case 'left': return { x: -40, y: 0 };
      case 'right': return { x: 40, y: 0 };
      case 'up':
      default: return { x: 0, y: 40 };
    }
  };

  const initial = { opacity: 0, ...getInitialOffset() };

  return (
    <motion.div
      className={className}
      initial={initial}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        type: 'spring',
        damping: 25,
        stiffness: 120,
        delay: delay
      }}
    >
      {children}
    </motion.div>
  );
};

export default AnimatedSection;
