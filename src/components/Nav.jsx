import React from 'react';
import { motion } from 'framer-motion';

export default function Nav() {
  return (
    <nav className="fixed top-0 left-0 right-0 h-16 bg-[#080808]/70 backdrop-blur-[24px] border-b border-white/5 z-50 flex items-center justify-between px-6">
      {/* Left */}
      <div className="flex items-center gap-2">
        <motion.div
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="w-[7px] h-[7px] bg-indigo rounded-full"
        />
        <span className="text-[14px] font-medium tracking-[0.16em] uppercase">ARIA</span>
      </div>

      {/* Center */}
      <div></div>

      {/* Right */}
      <div>
        <div className="text-[11px] text-white/30 border border-white/10 rounded-full px-[14px] py-[5px]">
          Gemini 1.5 Pro
        </div>
      </div>
    </nav>
  );
}
