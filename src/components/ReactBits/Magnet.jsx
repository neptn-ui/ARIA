import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';

export default function Magnet({ children, className = '', padding = 100 }) {
  const ref = useRef(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    if (!ref.current) return;
    const { clientX, clientY } = e;
    const { left, top, width, height } = ref.current.getBoundingClientRect();
    
    const centerX = left + width / 2;
    const centerY = top + height / 2;
    
    // Check if within magnetic padding
    const distanceX = Math.abs(clientX - centerX);
    const distanceY = Math.abs(clientY - centerY);
    
    if (distanceX < width / 2 + padding && distanceY < height / 2 + padding) {
      setPosition({
        x: (clientX - centerX) * 0.2, // Pull strength
        y: (clientY - centerY) * 0.2
      });
    } else {
      setPosition({ x: 0, y: 0 });
    }
  };

  const handleMouseLeave = () => {
    setPosition({ x: 0, y: 0 });
  };

  React.useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <motion.div
      ref={ref}
      animate={{ x: position.x, y: position.y }}
      transition={{ type: "spring", stiffness: 150, damping: 15, mass: 0.1 }}
      onMouseLeave={handleMouseLeave}
      className={className}
    >
      {children}
    </motion.div>
  );
}
