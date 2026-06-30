import React, { useEffect, useRef } from 'react';

export default function AuroraBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let t = 0;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize);
    resize();

    const animate = () => {
      t += 0.003;
      const w = canvas.width;
      const h = canvas.height;

      ctx.clearRect(0, 0, w, h);

      // Aurora bands
      const bands = [
        { color1: 'rgba(99,102,241,', color2: 'rgba(6,182,212,', yOff: 0.3, speed: 1, amp: 80 },
        { color1: 'rgba(16,185,129,', color2: 'rgba(99,102,241,', yOff: 0.5, speed: 0.7, amp: 60 },
        { color1: 'rgba(245,158,11,', color2: 'rgba(239,68,68,', yOff: 0.7, speed: 1.3, amp: 40 },
      ];

      bands.forEach((band, bi) => {
        const baseY = h * band.yOff;

        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          const opacity = 0.015 - i * 0.004;

          for (let x = 0; x <= w; x += 4) {
            const xNorm = x / w;
            const wave1 = Math.sin(xNorm * 4 + t * band.speed + bi) * band.amp;
            const wave2 = Math.sin(xNorm * 7 + t * band.speed * 0.6 + bi * 2) * band.amp * 0.5;
            const wave3 = Math.sin(xNorm * 2 + t * band.speed * 0.3) * band.amp * 0.8;
            const y = baseY + wave1 + wave2 + wave3 + i * 30;

            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }

          // Close the path to fill
          ctx.lineTo(w, h);
          ctx.lineTo(0, h);
          ctx.closePath();

          const grad = ctx.createLinearGradient(0, baseY - 100, w, baseY + 100);
          grad.addColorStop(0, band.color1 + opacity + ')');
          grad.addColorStop(0.5, band.color2 + (opacity * 1.5) + ')');
          grad.addColorStop(1, band.color1 + (opacity * 0.5) + ')');
          ctx.fillStyle = grad;
          ctx.fill();
        }
      });

      // Floating bokeh/light orbs
      for (let i = 0; i < 8; i++) {
        const x = (Math.sin(t * 0.3 + i * 1.7) * 0.4 + 0.5) * w;
        const y = (Math.cos(t * 0.2 + i * 2.3) * 0.3 + 0.5) * h;
        const radius = 80 + Math.sin(t + i) * 30;
        const opacity = 0.015 + Math.sin(t * 0.5 + i) * 0.008;

        const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
        const hue = (i * 45 + t * 20) % 360;
        grad.addColorStop(0, `hsla(${hue}, 70%, 60%, ${opacity})`);
        grad.addColorStop(1, `hsla(${hue}, 70%, 60%, 0)`);
        ctx.fillStyle = grad;
        ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
      }

      animId = requestAnimationFrame(animate);
    };

    animate();
    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ opacity: 1 }}
    />
  );
}
