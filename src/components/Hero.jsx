import React, { useEffect, useState, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import Orb from './Orb';
import SplitText from './ReactBits/SplitText';
import Magnet from './ReactBits/Magnet';
import Particles from './ReactBits/Particles';

export default function Hero({ appState }) {
  const isThinking = appState === 'thinking';
  const { scrollY } = useScroll();
  const yOrb = useTransform(scrollY, [0, 1000], [0, -400]);

  const [mounted, setMounted] = useState(false);
  const [isActivating, setIsActivating] = useState(false);
  const [shockwaveKey, setShockwaveKey] = useState(0);

  useEffect(() => setMounted(true), []);

  const handleActivate = useCallback(() => {
    setIsActivating(true);
    setShockwaveKey(prev => prev + 1);

    // Flash effect
    const flash = document.createElement('div');
    flash.style.cssText = `
      position: fixed; inset: 0; z-index: 9999;
      background: radial-gradient(circle at 50% 50%, rgba(99,102,241,0.3), transparent 70%);
      pointer-events: none;
      animation: heroFlash 0.8s ease-out forwards;
    `;
    document.body.appendChild(flash);
    setTimeout(() => flash.remove(), 800);

    // Scroll after dramatic pause
    setTimeout(() => {
      document.getElementById('app-section').scrollIntoView({ behavior: 'smooth' });
      setIsActivating(false);
    }, 600);
  }, []);

  const chips = [
    { text: "Assignment · 3h left", color: "bg-red-500", top: "15%", left: "8%", delay: 0, duration: 6 },
    { text: "Interview · tomorrow", color: "bg-indigo", top: "22%", right: "12%", delay: 1, duration: 7 },
    { text: "Bill · overdue", color: "bg-amber", top: "62%", left: "12%", delay: 2, duration: 5 },
    { text: "Meeting · 2pm", color: "bg-emerald", top: "72%", right: "8%", delay: 0.5, duration: 8 },
    { text: "Focus · active", color: "bg-indigo", top: "45%", left: "3%", delay: 1.5, duration: 6.5 },
    { text: "Gym · 6am", color: "bg-emerald", top: "50%", right: "5%", delay: 2.5, duration: 7.5 },
  ];

  return (
    <section className="relative w-full h-[100vh] overflow-hidden flex flex-col items-center justify-center">

      {/* Orb glow bleed */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] pointer-events-none z-0"
        style={{
          background: 'radial-gradient(circle, rgba(6,182,212,0.08) 0%, rgba(99,102,241,0.05) 40%, transparent 70%)',
          filter: 'blur(60px)'
        }}
      />

      <Particles />

      {/* 3D Orb Canvas */}
      <motion.div
        style={{ y: yOrb }}
        className="absolute inset-0 z-[2] pointer-events-none"
        animate={isActivating ? { scale: [1, 1.15, 1] } : {}}
        transition={{ duration: 0.6, ease: "easeInOut" }}
      >
        <Canvas camera={{ position: [0, 0, 6], fov: 50 }} gl={{ alpha: true, antialias: true }}>
          <Orb isThinking={isThinking} />
        </Canvas>
      </motion.div>

      {/* Shockwave ring on CTA click */}
      <AnimatePresence>
        {isActivating && (
          <motion.div
            key={shockwaveKey}
            initial={{ scale: 0, opacity: 0.8 }}
            animate={{ scale: 4, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[200px] h-[200px] rounded-full border-2 border-indigo pointer-events-none z-[3]"
            style={{ boxShadow: '0 0 40px rgba(99,102,241,0.4), inset 0 0 40px rgba(99,102,241,0.2)' }}
          />
        )}
      </AnimatePresence>

      {/* Floating Chips */}
      {mounted && chips.map((chip, idx) => (
        <motion.div
          key={idx}
          initial={{ y: 0, opacity: 0 }}
          animate={{
            y: [-12, 0, -12],
            opacity: 1,
            ...(isActivating ? { scale: [1, 0.8, 1], opacity: [1, 0.3, 1] } : {})
          }}
          transition={{
            y: { duration: chip.duration, repeat: Infinity, ease: "easeInOut", delay: chip.delay },
            opacity: { duration: 1, delay: chip.delay }
          }}
          className="absolute z-10 hidden md:flex items-center gap-2 px-[18px] py-[8px] rounded-full border border-white/10 bg-white/[0.04] backdrop-blur-[20px] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
          style={{ top: chip.top, left: chip.left, right: chip.right }}
        >
          <div className={`w-1.5 h-1.5 rounded-full ${chip.color}`} />
          <span className="text-[12px] text-white/50 tracking-wide">{chip.text}</span>
        </motion.div>
      ))}

      {/* Hero Content */}
      <div className="relative z-10 flex flex-col items-center text-center mt-[-5%]">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.8 }}
          className="mb-6 text-[11px] tracking-[0.35em] uppercase text-white/20 font-medium"
        >
          AI Productivity Agent
        </motion.div>

        <h1 className="text-[clamp(56px,10vw,130px)] font-[800] leading-[0.85] tracking-[-0.05em] flex flex-col items-center uppercase mb-8">
          <SplitText text="never miss" delay={0.1} className="text-white" />
          <SplitText text="a deadline" delay={0.8} className="hero-text-stroke" />
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.5, duration: 1 }}
          className="text-[16px] text-white/35 font-[300] max-w-[460px] leading-[1.8] mb-12 px-4"
        >
          Dump your chaos. ARIA thinks ahead, catches what's at risk, and tells you exactly what to do right now.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.8, duration: 0.6 }}
        >
          <Magnet>
            <button
              onClick={handleActivate}
              className="group relative outline-none rounded-full px-[44px] py-[16px] text-[13px] tracking-[0.12em] uppercase overflow-hidden interactive"
              style={{
                background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(6,182,212,0.1))',
                border: '1px solid rgba(99,102,241,0.3)',
                boxShadow: '0 0 30px rgba(99,102,241,0.1), inset 0 1px 0 rgba(255,255,255,0.1)',
              }}
            >
              {/* Animated shine sweep */}
              <div className="absolute inset-0 overflow-hidden rounded-full">
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{
                    background: 'linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.08) 45%, rgba(255,255,255,0.15) 50%, rgba(255,255,255,0.08) 55%, transparent 60%)',
                    animation: 'shineSweep 2s infinite',
                  }}
                />
              </div>

              {/* Glow border on hover */}
              <div
                className="absolute inset-[-1px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                style={{
                  background: 'linear-gradient(135deg, rgba(99,102,241,0.5), rgba(6,182,212,0.3))',
                  padding: '1px',
                  mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                  maskComposite: 'xor',
                  WebkitMaskComposite: 'xor',
                }}
              />

              <span className="relative z-10 flex items-center gap-3 text-white/90 group-hover:text-white transition-colors">
                <span className="w-2 h-2 rounded-full bg-indigo animate-pulse" />
                Activate ARIA
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="group-hover:translate-x-1 transition-transform">
                  <path d="M3 8h10m0 0L9 4m4 4L9 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </span>
            </button>
          </Magnet>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, y: [0, 8, 0] }}
          transition={{ opacity: { delay: 2.5 }, y: { duration: 2, repeat: Infinity, ease: "easeInOut" } }}
          className="absolute bottom-[-80px] flex flex-col items-center gap-2"
        >
          <div className="w-[1px] h-[40px] bg-gradient-to-b from-white/20 to-transparent" />
          <span className="text-[10px] tracking-[0.2em] text-white/15 uppercase">Scroll</span>
        </motion.div>
      </div>

    </section>
  );
}
