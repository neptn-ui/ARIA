import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

export default function GlitchText({ text, className = '' }) {
  const [isGlitching, setIsGlitching] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setIsGlitching(true);
      setTimeout(() => setIsGlitching(false), 400); // 400ms duration as requested
    }, 8000); // Trigger every 8 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <div className={`relative inline-block ${className}`}>
      {/* Base text */}
      <span className={isGlitching ? 'opacity-0' : 'opacity-100'}>{text}</span>

      {/* Glitch layers */}
      {isGlitching && (
        <>
          <motion.span
            className="absolute top-0 left-0 text-indigo"
            initial={{ x: 0 }}
            animate={{ x: [-2, 2, -1, 1, 0], y: [1, -1, 0, 1, 0] }}
            transition={{ duration: 0.4, ease: "linear" }}
          >
            {text}
          </motion.span>
          <motion.span
            className="absolute top-0 left-0 text-emerald"
            initial={{ x: 0 }}
            animate={{ x: [2, -2, 1, -1, 0], y: [-1, 1, -1, 0, 0] }}
            transition={{ duration: 0.4, ease: "linear" }}
            style={{ mixBlendMode: 'screen' }}
          >
            {text}
          </motion.span>
        </>
      )}
    </div>
  );
}
