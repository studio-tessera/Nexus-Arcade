import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
  isPurple: boolean;
}

const GOLD_COLORS = ['#E6D5B8', '#C9B38C', '#F5F2EB'];
const PURPLE_COLORS = ['#A584C8', '#7E57A6'];

/**
 * Interactive atmospheric constellation particles (champagne gold + hero hair purple)
 * with subtle connecting energy threads and pointer/touch swirl reaction.
 */
export function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles: Particle[] = [];
    const pointer = { x: -9999, y: -9999, active: false };

    const initParticles = () => {
      const targetCount = Math.min(72, Math.max(26, Math.floor((width * height) / 22000)));
      particles = Array.from({ length: targetCount }, () => {
        const isPurple = Math.random() < 0.42;
        const palette = isPurple ? PURPLE_COLORS : GOLD_COLORS;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.42,
          vy: (Math.random() - 0.5) * 0.36 - 0.08,
          radius: Math.random() * 1.8 + 0.7,
          color: palette[Math.floor(Math.random() * palette.length)],
          alpha: Math.random() * 0.42 + 0.18,
          isPurple,
        };
      });
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initParticles();
    };

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const drawFrame = (animate: boolean) => {
      ctx.clearRect(0, 0, width, height);

      // Update positions & gentle pointer push
      if (animate) {
        for (const p of particles) {
          if (pointer.active) {
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < 19000 && distSq > 1) {
              const dist = Math.sqrt(distSq);
              const force = ((138 - dist) / 138) * 0.35;
              p.vx += (dx / dist) * force * 0.18;
              p.vy += (dy / dist) * force * 0.18;
            }
          }

          // Gentle velocity damping so swirl relaxes smoothly
          p.vx *= 0.992;
          p.vy *= 0.992;
          // Keep gentle minimum drift
          if (Math.abs(p.vx) < 0.08) p.vx += (Math.random() - 0.5) * 0.02;
          if (Math.abs(p.vy) < 0.08) p.vy -= 0.012;

          p.x += p.vx;
          p.y += p.vy;

          if (p.y < -16) {
            p.y = height + 16;
            p.x = Math.random() * width;
          } else if (p.y > height + 16) {
            p.y = -16;
            p.x = Math.random() * width;
          }
          if (p.x < -16) p.x = width + 16;
          if (p.x > width + 16) p.x = -16;
        }
      }

      // Draw subtle constellation connecting lines
      const maxDist = 132;
      const maxDistSq = maxDist * maxDist;
      ctx.lineWidth = 0.65;
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dSq = dx * dx + dy * dy;
          if (dSq < maxDistSq) {
            const strength = 1 - Math.sqrt(dSq) / maxDist;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle =
              a.isPurple || b.isPurple
                ? `rgba(165, 132, 200, ${(strength * 0.22).toFixed(3)})`
                : `rgba(201, 179, 140, ${(strength * 0.16).toFixed(3)})`;
            ctx.stroke();
          }
        }
      }

      // Draw glowing particles
      for (const p of particles) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.shadowBlur = p.isPurple ? 10 : 7;
        ctx.shadowColor = p.isPurple ? '#7E57A6' : '#C9B38C';
        ctx.fill();
      }

      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
      if (animate) {
        rafId = window.requestAnimationFrame(() => drawFrame(true));
      }
    };

    resize();
    if (prefersReduced) {
      drawFrame(false);
    } else {
      drawFrame(true);
    }
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-75"
    />
  );
}
