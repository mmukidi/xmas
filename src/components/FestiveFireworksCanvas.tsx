"use client";

import { useEffect, useRef } from "react";

interface FestiveFireworksCanvasProps {
  enabled: boolean;
  /** Incrementing this number launches a celebratory multi-rocket salvo */
  burstTrigger?: number;
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  trail: Array<{ x: number; y: number }>;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  alpha: number;
  decay: number;
  size: number;
  twinkle: boolean;
  prevX: number;
  prevY: number;
}

const PALETTES = [
  ["#fff3d1", "#f4d483", "#d6a449"], // Champagne Gold
  ["#ffe4e8", "#ff6b81", "#d92642", "#f6d78a"], // Royal Ruby & Gold
  ["#ffffff", "#faecc8", "#e8be63"], // Starlight Ivory & Gold
  ["#ffd1dc", "#f7c873", "#ff4d6d"], // Festive Rose & Crimson
];

export function FestiveFireworksCanvas({
  enabled,
  burstTrigger = 0,
}: FestiveFireworksCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const salvoQueueRef = useRef<number>(0);

  useEffect(() => {
    if (burstTrigger > 0) {
      salvoQueueRef.current += 4;
    }
  }, [burstTrigger]);

  useEffect(() => {
    if (!enabled) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    const isMobile = width < 640;

    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];
    let rafId = 0;
    let lastAutoLaunch = performance.now() - 1200;
    let lastSalvoStep = 0;

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    const launchRocket = (preferredX?: number) => {
      const palette = PALETTES[Math.floor(Math.random() * PALETTES.length)];
      const startX =
        preferredX ?? width * (0.14 + Math.random() * 0.72);
      const targetY = height * (0.12 + Math.random() * 0.34);
      const travelY = height * 0.92 - targetY;
      const speedY = -(Math.sqrt(travelY * 0.14) + 2.4);

      rockets.push({
        x: startX,
        y: height * 0.95,
        vx: (Math.random() - 0.5) * 1.4,
        vy: speedY,
        targetY,
        color: palette[0],
        trail: [],
      });
    };

    const explode = (x: number, y: number) => {
      const palette = PALETTES[Math.floor(Math.random() * PALETTES.length)];
      const count = isMobile ? 34 : 52;
      const isRing = Math.random() < 0.35;

      for (let i = 0; i < count; i++) {
        const angle = isRing
          ? (Math.PI * 2 * i) / count
          : Math.random() * Math.PI * 2;
        const speed = isRing
          ? 2.6 + Math.random() * 0.9
          : 1.1 + Math.random() * 3.8;
        const color = palette[Math.floor(Math.random() * palette.length)];

        sparks.push({
          x,
          y,
          prevX: x,
          prevY: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color,
          alpha: 1,
          decay: 0.011 + Math.random() * 0.012,
          size: 1.3 + Math.random() * 1.7,
          twinkle: Math.random() < 0.45,
        });
      }
    };

    // Immediate graceful opening fireworks on load
    launchRocket(width * 0.24);
    window.setTimeout(() => launchRocket(width * 0.76), 550);

    const tick = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      // Process celebratory salvo queue (staggered 220ms apart)
      if (salvoQueueRef.current > 0 && now - lastSalvoStep > 220) {
        salvoQueueRef.current -= 1;
        lastSalvoStep = now;
        launchRocket(width * (0.18 + Math.random() * 0.64));
      }

      // Gentle ambient fireworks rhythm
      const interval = isMobile ? 2800 : 2100;
      if (now - lastAutoLaunch > interval && rockets.length < 3) {
        lastAutoLaunch = now;
        launchRocket();
      }

      // Update & draw ascending golden comet rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 7) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.065;

        // Glowing trail
        if (r.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(r.trail[0].x, r.trail[0].y);
          for (let j = 1; j < r.trail.length; j++) {
            ctx.lineTo(r.trail[j].x, r.trail[j].y);
          }
          ctx.strokeStyle = "rgba(250, 236, 200, 0.55)";
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = r.color;
        ctx.fill();

        if (r.vy >= -0.4 || r.y <= r.targetY) {
          explode(r.x, r.y);
          rockets.splice(i, 1);
        }
      }

      // Update & draw starburst sparks
      ctx.globalCompositeOperation = "lighter";
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.prevX = s.x;
        s.prevY = s.y;
        s.vx *= 0.975;
        s.vy *= 0.975;
        s.vy += 0.042;
        s.x += s.vx;
        s.y += s.vy;
        s.alpha -= s.decay;

        if (s.alpha <= 0.02) {
          sparks.splice(i, 1);
          continue;
        }

        const flicker = s.twinkle && Math.random() < 0.28 ? 0.35 : 1;
        ctx.globalAlpha = Math.max(0, s.alpha * flicker * 0.9);

        // Delicate spark tail
        ctx.beginPath();
        ctx.moveTo(s.prevX, s.prevY);
        ctx.lineTo(s.x, s.y);
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.size;
        ctx.lineCap = "round";
        ctx.stroke();

        // Warm star tip
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * 0.85, 0, Math.PI * 2);
        ctx.fillStyle = s.color;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-25 h-full w-full"
    />
  );
}
