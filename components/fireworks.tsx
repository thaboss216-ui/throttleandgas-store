'use client';
import { useEffect, useRef } from 'react';
export function Fireworks() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = ref.current; if (!canvas) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    let w = canvas.width = window.innerWidth; let h = canvas.height = 460;
    const colors = ['#00ffff', '#ff00ff', '#8b00ff', '#00ffcc', '#ffd700'];
    type P = { x: number; y: number; vx: number; vy: number; life: number; color: string };
    let parts: P[] = []; let raf = 0; let last = 0;
    const burst = () => { const x = Math.random() * w; const y = 50 + Math.random() * 200; const color = colors[Math.floor(Math.random() * colors.length)]; for (let i = 0; i < 60; i++) { const a = (Math.PI * 2 * i) / 60; const s = 1.2 + Math.random() * 3.2; parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 70 + Math.random() * 30, color }); } };
    const tick = (t: number) => { if (t - last > 650) { burst(); last = t; } ctx.clearRect(0, 0, w, h); parts = parts.filter(p => p.life > 0); for (const p of parts) { p.x += p.vx; p.y += p.vy; p.vy += 0.025; p.life--; ctx.globalAlpha = Math.max(p.life / 80, 0); ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2); ctx.fill(); } ctx.globalAlpha = 1; raf = requestAnimationFrame(tick); };
    burst(); burst(); raf = requestAnimationFrame(tick);
    const onResize = () => { w = canvas.width = window.innerWidth; };
    window.addEventListener('resize', onResize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', onResize); };
  }, []);
  return <canvas ref={ref} aria-hidden="true" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: 460, pointerEvents: 'none', zIndex: 5 }} />;
}
