"use client";

import { useEffect, useRef } from "react";

interface StarlightParticlesCanvasProps {
  enabled: boolean;
}

interface Ember {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  drift: number;
  phase: number;
  opacity: number;
  color: string;
}

const COLORS = [
  "rgba(255, 242, 204,", // Gold starlight
  "rgba(243, 215, 142,", // Champagne gold
  "rgba(255, 115, 138,", // Warm festive red glow
  "rgba(74, 222, 160,", // Festive emerald sparkle
];

/**
 * Warm NC Christmas Fairy-Light Bokeh & Golden Embers (no snow!).
 * Gently rises like warm Christmas tree lights and candlelight sparkles.
 */
export function StarlightParticlesCanvas({
  enabled,
}: StarlightParticlesCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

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

    let animationId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const count = Math.min(48, Math.max(22, Math.floor(width / 26)));
    const embers: Ember[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 1.2 + Math.random() * 2.6,
      speedY: 0.25 + Math.random() * 0.55,
      drift: 0.2 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
      opacity: 0.25 + Math.random() * 0.55,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
    }));

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    let tick = 0;
    const render = () => {
      tick += 0.015;
      ctx.clearRect(0, 0, width, height);

      for (const e of embers) {
        e.y -= e.speedY;
        e.x += Math.sin(tick + e.phase) * e.drift;

        if (e.y < -10) {
          e.y = height + 10;
          e.x = Math.random() * width;
        }
        if (e.x > width + 10) e.x = -10;
        if (e.x < -10) e.x = width + 10;

        const twinkle = 0.65 + Math.sin(tick * 2.4 + e.phase) * 0.35;
        // Softly dim embers over the upper-center portrait area so faces stay crystal clear
        const inFaceZone =
          e.x > width * 0.28 &&
          e.x < width * 0.72 &&
          e.y > height * 0.14 &&
          e.y < height * 0.56;
        const zoneFactor = inFaceZone ? 0.18 : 1;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.radius, 0, Math.PI * 2);
        ctx.fillStyle = `${e.color} ${e.opacity * twinkle * zoneFactor})`;
        ctx.fill();
      }

      animationId = window.requestAnimationFrame(render);
    };

    animationId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animationId);
      window.removeEventListener("resize", handleResize);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[12] h-full w-full"
    />
  );
}
