"use client";

import { useEffect, useRef } from "react";

interface GoldConfettiBurstProps {
  active: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vRot: number;
  color: string;
  life: number;
  shape: "rect" | "circle";
}

// 60% Red, 30% Green, 10% Gold celebratory confetti explosion!
const COLORS = [
  "#e11d48",
  "#be123c",
  "#ff4d6d",
  "#10b981",
  "#059669",
  "#f6d884",
  "#fff2cc",
];

export function GoldConfettiBurst({ active }: GoldConfettiBurstProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;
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

    const width = (canvas.width = window.innerWidth);
    const height = (canvas.height = window.innerHeight);

    const makeWave = (count: number, originX: number, originY: number): Particle[] =>
      Array.from({ length: count }, () => {
        const angle = Math.random() * Math.PI * 2;
        const speed = 4 + Math.random() * 12;
        return {
          x: originX + (Math.random() - 0.5) * 60,
          y: originY + (Math.random() - 0.5) * 40,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 4,
          size: 5 + Math.random() * 7,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.3,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          life: 1,
          shape: Math.random() < 0.3 ? "circle" : "rect",
        };
      });

    const particles: Particle[] = [
      ...makeWave(95, width * 0.5, height * 0.45),
      ...makeWave(45, width * 0.25, height * 0.5),
      ...makeWave(45, width * 0.75, height * 0.5),
    ];

    let rafId = 0;
    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      let alive = false;

      for (const p of particles) {
        if (p.life <= 0) continue;
        alive = true;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.24;
        p.vx *= 0.985;
        p.rotation += p.vRot;
        p.life -= 0.0095;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        if (p.shape === "circle") {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.4, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, -p.size * 0.35, p.size, p.size * 0.7);
        }
        ctx.restore();
      }

      if (alive) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, [active]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 h-full w-full"
    />
  );
}
