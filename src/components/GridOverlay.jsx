import React, { useEffect, useRef } from 'react';

export default function GridOverlay() {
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
      t += 0.005;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Perspective grid (vanishing point at center-top)
      const vpX = w / 2;
      const vpY = h * 0.3;
      const gridLines = 30;
      const horizonY = h * 0.55;

      // Only draw below horizon
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, horizonY, w, h - horizonY);
      ctx.clip();

      // Radial lines from vanishing point
      for (let i = -gridLines; i <= gridLines; i++) {
        const spread = (i / gridLines) * w * 1.5;
        const opacity = 0.04 * (1 - Math.abs(i / gridLines) * 0.7);
        ctx.strokeStyle = `rgba(99, 102, 241, ${opacity})`;
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(vpX, vpY);
        ctx.lineTo(vpX + spread, h);
        ctx.stroke();
      }

      // Horizontal perspective lines
      for (let i = 0; i < 20; i++) {
        const frac = i / 20;
        const y = horizonY + (h - horizonY) * Math.pow(frac, 2);
        const scrollOffset = (t * 50 * Math.pow(frac, 1.5)) % ((h - horizonY) / 20);
        const yy = y + scrollOffset;
        if (yy < horizonY || yy > h) continue;

        const dist = (yy - horizonY) / (h - horizonY);
        const opacity = 0.06 * dist;
        ctx.strokeStyle = `rgba(99, 102, 241, ${opacity})`;
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(0, yy);
        ctx.lineTo(w, yy);
        ctx.stroke();
      }

      ctx.restore();

      // Horizon glow line
      const horizGrad = ctx.createLinearGradient(0, horizonY, w, horizonY);
      horizGrad.addColorStop(0, 'rgba(99, 102, 241, 0)');
      horizGrad.addColorStop(0.3, 'rgba(99, 102, 241, 0.08)');
      horizGrad.addColorStop(0.5, 'rgba(6, 182, 212, 0.12)');
      horizGrad.addColorStop(0.7, 'rgba(99, 102, 241, 0.08)');
      horizGrad.addColorStop(1, 'rgba(99, 102, 241, 0)');
      ctx.strokeStyle = horizGrad;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(w, horizonY);
      ctx.stroke();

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
      className="fixed inset-0 pointer-events-none z-[1]"
    />
  );
}
