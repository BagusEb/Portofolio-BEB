import React from 'react';
import { motion } from 'framer-motion';

const ScrollReveal = ({ children, delay = 0, yOffset = 40, className = "" }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px -10% 0px" }} // Trigger slightly before it enters fully
      transition={{ 
        duration: 0.8, 
        delay: delay, 
        ease: [0.16, 1, 0.3, 1] // Elegant ease-out cubic bezier curve
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export default ScrollReveal;
