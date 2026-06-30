import React, { useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'framer-motion';

gsap.registerPlugin(ScrollTrigger);

export default function ScrollScene() {
  const containerRef = useRef(null);
  const neverRef = useRef(null);
  const missRef = useRef(null);
  const aRef = useRef(null);
  const deadlineRef = useRef(null);
  const sec1Ref = useRef(null);
  const sec2Ref = useRef(null);
  const sec3Ref = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Section 1: "NEVER" drifts left + fades
      gsap.to(neverRef.current, {
        x: -120,
        opacity: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: sec1Ref.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      // Section 2: "MISS" drifts right + fades
      gsap.to(missRef.current, {
        x: 140,
        opacity: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: sec2Ref.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      // Section 3: "A DEADLINE" scales up + fades
      gsap.to([aRef.current, deadlineRef.current], {
        scale: 1.08,
        opacity: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: sec3Ref.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const eyebrowStyle = {
    fontSize: 10,
    letterSpacing: '0.2em',
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.3)',
    marginBottom: 16,
    fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
  };

  const bodyStyle = {
    fontSize: 14,
    fontWeight: 300,
    color: 'rgba(255,255,255,0.5)',
    lineHeight: 1.8,
    fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
  };

  const handleActivate = () => {
    document.getElementById('activate')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div ref={containerRef}>
      {/* ===== SECTION 1: NEVER ===== */}
      <section
        ref={sec1Ref}
        style={{
          height: '100vh',
          position: 'relative',
          overflow: 'hidden',
          background: '#080808',
          display: 'flex',
          alignItems: 'flex-end',
        }}
      >
        <div
          ref={neverRef}
          style={{
            fontSize: 'clamp(160px, 22vw, 340px)',
            fontWeight: 900,
            letterSpacing: '-0.06em',
            lineHeight: 0.82,
            color: '#ffffff',
            position: 'relative',
            left: -40,
            paddingBottom: '5vh',
            fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
            userSelect: 'none',
          }}
        >
          NEVER
        </div>

        {/* Content block */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1, delay: 0.3 }}
          style={{
            position: 'absolute',
            top: '40%',
            right: 80,
            maxWidth: 280,
          }}
          className="hidden md:block"
        >
          <div style={eyebrowStyle}>01 — The Problem</div>
          <p style={bodyStyle}>
            You have 14 tabs open, 6 unread reminders, and 3 deadlines you've already half-forgotten. ARIA doesn't remind you. She intervenes.
          </p>
        </motion.div>
      </section>

      {/* ===== SECTION 2: MISS ===== */}
      <section
        ref={sec2Ref}
        style={{
          height: '100vh',
          position: 'relative',
          overflow: 'hidden',
          background: '#080808',
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'flex-end',
        }}
      >
        <div
          ref={missRef}
          style={{
            fontSize: 'clamp(160px, 22vw, 340px)',
            fontWeight: 900,
            letterSpacing: '-0.06em',
            lineHeight: 0.82,
            color: '#ffffff',
            position: 'relative',
            right: -40,
            paddingBottom: '5vh',
            fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
            zIndex: 5,
            userSelect: 'none',
          }}
        >
          MISS
        </div>

        {/* Content block */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1, delay: 0.3 }}
          style={{
            position: 'absolute',
            top: '38%',
            left: 80,
            maxWidth: 280,
          }}
          className="hidden md:block"
        >
          <div style={eyebrowStyle}>02 — The Cost</div>
          <p style={bodyStyle}>
            Every missed deadline is a decision you made by default. ARIA makes the decision consciously — so you don't pay the price later.
          </p>
        </motion.div>
      </section>

      {/* ===== SECTION 3: A DEADLINE ===== */}
      <section
        ref={sec3Ref}
        style={{
          height: '100vh',
          position: 'relative',
          overflow: 'hidden',
          background: '#080808',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div style={{ textAlign: 'center', userSelect: 'none' }}>
          <div
            ref={aRef}
            style={{
              fontSize: 'clamp(200px, 28vw, 420px)',
              fontWeight: 900,
              letterSpacing: '-0.06em',
              lineHeight: 0.82,
              color: '#ffffff',
              fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
            }}
          >
            A
          </div>
          <div
            ref={deadlineRef}
            style={{
              fontSize: 'clamp(100px, 14vw, 220px)',
              fontWeight: 900,
              letterSpacing: '-0.04em',
              lineHeight: 0.85,
              color: '#ffffff',
              fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
            }}
          >
            DEADLINE
          </div>
        </div>

        {/* Content block */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1, delay: 0.5 }}
          style={{
            maxWidth: 360,
            textAlign: 'center',
            marginTop: 60,
          }}
        >
          <div style={eyebrowStyle}>03 — The Solution</div>
          <p style={{ ...bodyStyle, marginBottom: 40 }}>
            Dump your chaos into ARIA. She parses it, reasons about what's at risk, builds your day, and tells you the one thing to do right now.
          </p>
          <motion.button
            onClick={handleActivate}
            whileHover={{ borderColor: '#6366f1', color: '#6366f1', scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            className="interactive"
            style={{
              background: 'transparent',
              border: '1px solid rgba(255,255,255,0.25)',
              color: 'rgba(255,255,255,0.7)',
              fontSize: 14,
              letterSpacing: '0.08em',
              padding: '14px 40px',
              borderRadius: 100,
              fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
              transition: 'border-color 0.3s, color 0.3s',
            }}
          >
            Activate ARIA →
          </motion.button>
        </motion.div>
      </section>
    </div>
  );
}
