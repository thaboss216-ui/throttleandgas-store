'use client';
import { useEffect, useRef } from 'react';
export function Fireworks() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = ref.current; if (!canvas) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    let w = canvas.width = canvas.offsetWidth; let h = canvas.height = 420;
    const colors = ['#00ffff', '#ff00ff', '#8b00ff', '#00ffcc', '#ffd700'];
    type P = { x: number; y: number; vx: number; vy: number; life: number; color: string };
    let parts: P[] = []; let raf = 0; let last = 0;
    const burst = () => { const x = Math.random() * w; const y = 60 + Math.random() * 180; const color = colors[Math.floor(Math.random() * colors.length)]; for (let i = 0; i < 42; i++) { const a = (Math.PI * 2 * i) / 42; const s = 1 + Math.random() * 2.6; parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 55 + Math.random() * 25, color }); } };
    const tick = (t: number) => { if (t - last > 850) { burst(); last = t; } ctx.clearRect(0, 0, w, h); parts = parts.filter(p => p.life > 0); for (const p of parts) { p.x += p.vx; p.y += p.vy; p.vy += 0.025; p.life--; ctx.globalAlpha = Math.max(p.life / 70, 0); ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2); ctx.fill(); } ctx.globalAlpha = 1; raf = requestAnimationFrame(tick); };
    burst(); raf = requestAnimationFrame(tick);
    const onResize = () => { w = canvas.width = canvas.offsetWidth; };
    window.addEventListener('resize', onResize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', onResize); };
  }, []);
  return <canvas ref={ref} aria-hidden="true" style={{ position: 'absolute', inset: '0 auto auto 0', width: '100%', height: 420, pointerEvents: 'none', zIndex: 1 }} />;
}
