"use client";

import { useEffect, useRef } from "react";

interface FireworksProps {
  /** Run bursts continuously (ambient) or only while `active` (celebration). */
  active?: boolean;
  /** Higher = more frequent, bigger bursts. */
  intensity?: number;
  className?: string;
}

const COLORS = ["#ffd978", "#ff4d63", "#ffffff", "#5be3a1", "#ffb347", "#ff8ab3"];

interface Particle {
  x: number; y: number; vx: number; vy: number;
  life: number; max: number; color: string; size: number;
}
interface Rocket { x: number; y: number; vx: number; vy: number; ty: number; color: string }

/**
 * Light canvas fireworks. Pauses when off-screen or the tab is hidden,
 * caps resolution, and renders nothing for prefers-reduced-motion.
 */
export function Fireworks({ active = true, intensity = 1, className = "" }: FireworksProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(active);
  activeRef.current = active;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0, h = 0;
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = Math.max(1, r.width);
      h = Math.max(1, r.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const small = window.innerWidth < 640;
    const particles: Particle[] = [];
    const rockets: Rocket[] = [];
    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(canvas);

    let raf = 0;
    let prev = performance.now();
    let spawnIn = 0.6;

    const launch = () => {
      const x = w * (0.12 + Math.random() * 0.76);
      const ty = h * (0.12 + Math.random() * 0.33);
      const vy = -Math.sqrt(2 * 520 * (h - ty)) * 0.55;
      rockets.push({ x, y: h, vx: (Math.random() - 0.5) * 40, vy: Math.max(vy, -h * 1.1), ty, color: COLORS[(Math.random() * COLORS.length) | 0] });
    };
    const explode = (x: number, y: number, color: string) => {
      const count = Math.round((small ? 56 : 90) * (0.8 + intensity * 0.4));
      const speed = (small ? 150 : 230) * (0.8 + Math.random() * 0.5);
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + Math.random() * 0.2;
        const s = speed * (0.35 + Math.random() * 0.65);
        particles.push({
          x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
          life: 0, max: 1.1 + Math.random() * 0.9,
          color: Math.random() < 0.25 ? "#ffffff" : color, size: 1.8 + Math.random() * 1.6,
        });
      }
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.033, (now - prev) / 1000);
      prev = now;
      if (!visible || document.hidden) return;

      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0,0,0,0.22)";
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";

      if (activeRef.current) {
        spawnIn -= dt;
        if (spawnIn <= 0) {
          launch();
          spawnIn = (1.0 + Math.random() * 1.2) / intensity;
        }
      }
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.vy += 520 * dt * 0.6;
        r.x += r.vx * dt; r.y += r.vy * dt;
        ctx.fillStyle = "#fff3c9";
        ctx.fillRect(r.x - 1, r.y - 1, 2.4, 6);
        if (r.vy >= -30 || r.y <= r.ty) {
          explode(r.x, r.y, r.color);
          rockets.splice(i, 1);
        }
      }
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += dt;
        if (p.life >= p.max) { particles.splice(i, 1); continue; }
        p.vx *= 0.985; p.vy = p.vy * 0.985 + 110 * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
        const k = 1 - p.life / p.max;
        ctx.globalAlpha = Math.min(1, k * 1.6);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.6 + k * 0.9), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [intensity]);

  return <canvas ref={ref} aria-hidden="true" className={`fw ${className}`} />;
}
