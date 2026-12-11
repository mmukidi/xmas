"use client";

import { useEffect, useRef } from "react";

interface FestiveFireworksCanvasProps {
  enabled: boolean;
  /** Incrementing this launches a mega celebration fireworks explosion */
  burstTrigger?: number;
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  mega: boolean;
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

// 60% Red, 30% Pine/Emerald Green, 10% Bright Gold Celebration Fireworks
const PALETTES = [
  ["#ff4d67", "#ff8fa3", "#fff0c4"], // Festive Red + Gold tips
  ["#ff3855", "#d91e3a", "#f5d782"], // Royal Crimson + Champagne
  ["#34d399", "#10b981", "#fff2c8"], // Christmas Pine Green + Gold
  ["#fff3d1", "#f4d483", "#ff4d67", "#34d399"], // Grand Holiday Trio
];

export function FestiveFireworksCanvas({
  enabled,
  burstTrigger = 0,
}: FestiveFireworksCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const salvoQueueRef = useRef<number>(0);

  useEffect(() => {
    if (burstTrigger > 0) {
      // Big 9-rocket grand finale explosion!
      salvoQueueRef.current += 9;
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
    let lastAutoLaunch = performance.now() - 1000;
    let lastSalvoStep = 0;

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    const launchRocket = (preferredX?: number, mega = false) => {
      const palette = PALETTES[Math.floor(Math.random() * PALETTES.length)];
      // Ambient rockets frame the left/right edges & high sky so Manu & Minu's faces stay clear;
      // mega celebration rockets burst gloriously across the entire sky!
      const sideX = isMobile
        ? Math.random() < 0.5
          ? width * (0.05 + Math.random() * 0.09)
          : width * (0.86 + Math.random() * 0.09)
        : Math.random() < 0.5
          ? width * (0.08 + Math.random() * 0.18)
          : width * (0.74 + Math.random() * 0.18);
      const startX =
        preferredX ??
        (mega ? width * (0.14 + Math.random() * 0.72) : sideX);
      const targetY = height * (mega ? 0.14 + Math.random() * 0.32 : isMobile ? 0.06 + Math.random() * 0.1 : 0.09 + Math.random() * 0.18);
      const travelY = height * 0.94 - targetY;
      const speedY = -(Math.sqrt(travelY * 0.15) + (mega ? 3.0 : 2.3));

      rockets.push({
        x: startX,
        y: height * 0.96,
        vx: (Math.random() - 0.5) * 1.6,
        vy: speedY,
        targetY,
        color: palette[0],
        mega,
        trail: [],
      });
    };

    const explode = (x: number, y: number, mega: boolean) => {
      const palette = PALETTES[Math.floor(Math.random() * PALETTES.length)];
      const baseCount = isMobile ? 36 : 56;
      const count = mega ? Math.floor(baseCount * 1.55) : baseCount;
      const isRing = Math.random() < 0.35;

      for (let i = 0; i < count; i++) {
        const angle = isRing
          ? (Math.PI * 2 * i) / count
          : Math.random() * Math.PI * 2;
        const speed = isRing
          ? (mega ? 3.5 : 2.6) + Math.random() * 1.1
          : 1.2 + Math.random() * (mega ? 5.2 : 3.8);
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
          decay: 0.01 + Math.random() * 0.012,
          size: (mega ? 1.7 : 1.3) + Math.random() * 1.8,
          twinkle: Math.random() < 0.5,
        });
      }
    };

    // Joyful opening fireworks burst
    launchRocket(width * 0.22, false);
    window.setTimeout(() => launchRocket(width * 0.78, false), 450);

    const tick = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      if (salvoQueueRef.current > 0 && now - lastSalvoStep > 160) {
        salvoQueueRef.current -= 1;
        lastSalvoStep = now;
        launchRocket(width * (0.14 + Math.random() * 0.72), true);
      }

      const interval = isMobile ? 2700 : 2100;
      if (now - lastAutoLaunch > interval && rockets.length < 4) {
        lastAutoLaunch = now;
        launchRocket(undefined, false);
      }

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 7) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.068;

        if (r.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(r.trail[0].x, r.trail[0].y);
          for (let j = 1; j < r.trail.length; j++) {
            ctx.lineTo(r.trail[j].x, r.trail[j].y);
          }
          ctx.strokeStyle = "rgba(255, 240, 196, 0.62)";
          ctx.lineWidth = r.mega ? 2.1 : 1.5;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(r.x, r.y, r.mega ? 2.8 : 2.1, 0, Math.PI * 2);
        ctx.fillStyle = r.color;
        ctx.fill();

        if (r.vy >= -0.4 || r.y <= r.targetY) {
          explode(r.x, r.y, r.mega);
          rockets.splice(i, 1);
        }
      }

      ctx.globalCompositeOperation = "lighter";
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.prevX = s.x;
        s.prevY = s.y;
        s.vx *= 0.974;
        s.vy *= 0.974;
        s.vy += 0.042;
        s.x += s.vx;
        s.y += s.vy;
        s.alpha -= s.decay;

        if (s.alpha <= 0.02) {
          sparks.splice(i, 1);
          continue;
        }

        const flicker = s.twinkle && Math.random() < 0.25 ? 0.35 : 1;
        ctx.globalAlpha = Math.max(0, s.alpha * flicker * 0.92);

        ctx.beginPath();
        ctx.moveTo(s.prevX, s.prevY);
        ctx.lineTo(s.x, s.y);
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.size;
        ctx.lineCap = "round";
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * 0.9, 0, Math.PI * 2);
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
      className="pointer-events-none fixed inset-0 z-[14] h-full w-full"
    />
  );
}
