import { useEffect, useRef } from 'react';

export interface ParticleFieldProps {
  className?: string;
  /** Particles per 10,000 px² of area (before the cap). */
  density?: number;
  /** Hard upper bound on particle count. */
  maxParticles?: number;
  /** Max distance (CSS px) at which two particles are linked. */
  linkDistance?: number;
  /** Lower alpha for light backgrounds. */
  light?: boolean;
}

const COLORS = ['0,168,255', '156,136,255', '72,126,176', '140,122,230'];

interface P {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  c: string;
}

/**
 * Drifting particles linked by lines when close. Canvas + requestAnimationFrame, no libraries.
 * Pauses off-screen / in hidden tabs; static (nothing drawn) under prefers-reduced-motion.
 */
const ParticleField = ({
  className = '',
  density = 0.9,
  maxParticles = 90,
  linkDistance = 130,
  light = false,
}: ParticleFieldProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (reduce?.matches) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let particles: P[] = [];
    let raf = 0;
    let inView = true;
    let pageVisible = !document.hidden;
    const mouse = { x: -9999, y: -9999, active: false };
    const dotAlpha = light ? 0.45 : 0.8;
    const lineAlpha = light ? 0.18 : 0.35;

    const seed = () => {
      const small = width < 640;
      const cap = small ? Math.min(40, maxParticles) : maxParticles;
      const count = Math.max(12, Math.min(cap, Math.round(((width * height) / 10000) * density)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.6 + 0.8,
        c: COLORS[(Math.random() * COLORS.length) | 0],
      }));
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const prevW = width;
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!particles.length || Math.abs(prevW - width) > 120) seed();
      else
        particles.forEach((p) => {
          p.x = Math.min(p.x, width);
          p.y = Math.min(p.y, height);
        });
    };

    const step = () => {
      ctx.clearRect(0, 0, width, height);
      const maxD2 = linkDistance * linkDistance;
      const mouseR = 140;

      for (const p of particles) {
        if (mouse.active) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < mouseR * mouseR && d2 > 1) {
            // Gentle repulsion near the cursor.
            const f = (1 - Math.sqrt(d2) / mouseR) * 0.6;
            p.x += (dx / Math.sqrt(d2)) * f;
            p.y += (dy / Math.sqrt(d2)) * f;
          }
        }
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;
        p.x = Math.max(0, Math.min(width, p.x));
        p.y = Math.max(0, Math.min(height, p.y));
      }

      ctx.lineWidth = 0.8;
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < maxD2) {
            ctx.strokeStyle = `rgba(${a.c},${(1 - d2 / maxD2) * lineAlpha})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
        // Faint link to the cursor (attraction cue).
        if (mouse.active) {
          const dx = a.x - mouse.x;
          const dy = a.y - mouse.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < maxD2 * 1.4) {
            ctx.strokeStyle = `rgba(0,168,255,${(1 - d2 / (maxD2 * 1.4)) * lineAlpha})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        }
      }

      for (const p of particles) {
        ctx.fillStyle = `rgba(${p.c},${dotAlpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      raf = requestAnimationFrame(step);
    };

    const start = () => {
      if (!raf && inView && pageVisible) raf = requestAnimationFrame(step);
    };
    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    resize();

    const ro = new ResizeObserver(() => resize());
    ro.observe(canvas);

    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) start();
      else stop();
    });
    io.observe(canvas);

    const onVisibility = () => {
      pageVisible = !document.hidden;
      if (pageVisible) start();
      else stop();
    };
    document.addEventListener('visibilitychange', onVisibility);

    // Canvas is pointer-events:none, so track the pointer on the window.
    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      mouse.active = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height;
      mouse.x = x;
      mouse.y = y;
    };
    const onLeave = () => {
      mouse.active = false;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);

    const onReduce = (e: MediaQueryListEvent) => {
      if (e.matches) {
        stop();
        ctx.clearRect(0, 0, width, height);
      }
    };
    reduce?.addEventListener?.('change', onReduce);

    start();

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      reduce?.removeEventListener?.('change', onReduce);
    };
  }, [density, maxParticles, linkDistance, light]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
};

export default ParticleField;
