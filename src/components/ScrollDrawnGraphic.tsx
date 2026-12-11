"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

interface ScrollDrawnStarCrestProps {
  variant?: "dark" | "light";
  className?: string;
}

/**
 * Intricate golden Christmas Star & Botanical Crest that physically draws
 * its own vector filigree strokes in real time as the user scrolls.
 */
export function ScrollDrawnStarCrest({
  variant = "light",
  className = "",
}: ScrollDrawnStarCrestProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 92%", "center 52%"],
  });

  const pathLength = useTransform(scrollYProgress, [0, 0.85], [0, 1]);
  const ringLength = useTransform(scrollYProgress, [0.1, 0.95], [0, 1]);
  const starRotate = useTransform(scrollYProgress, [0, 1], [-28, 0]);
  const starScale = useTransform(scrollYProgress, [0, 1], [0.76, 1]);
  const glowOpacity = useTransform(scrollYProgress, [0.3, 1], [0, 1]);

  const strokePrimary = variant === "light" ? "#b68a38" : "#ebd197";
  const strokeSecondary = variant === "light" ? "#cfa85b" : "#f6e4bc";

  return (
    <div
      ref={ref}
      className={`relative mx-auto flex h-24 w-24 items-center justify-center sm:h-28 sm:w-28 ${className}`}
    >
      <motion.div
        style={{ opacity: glowOpacity }}
        aria-hidden="true"
        className="pointer-events-none absolute inset-2 rounded-full bg-radial from-[#ebd197]/35 to-transparent blur-md"
      />
      <motion.svg
        style={{ rotate: starRotate, scale: starScale }}
        viewBox="0 0 120 120"
        fill="none"
        className="h-full w-full"
        aria-hidden="true"
      >
        {/* Outer Botanical Diamond & Circle */}
        <motion.circle
          cx="60"
          cy="60"
          r="48"
          stroke={strokePrimary}
          strokeWidth="1"
          strokeDasharray="3 5"
          style={{ pathLength: ringLength }}
        />
        <motion.circle
          cx="60"
          cy="60"
          r="39"
          stroke={strokeSecondary}
          strokeWidth="1.2"
          style={{ pathLength }}
        />
        {/* 8-Point Bethlehem Star */}
        <motion.path
          d="M60 12 L66 48 L102 60 L66 72 L60 108 L54 72 L18 60 L54 48 Z"
          stroke={strokePrimary}
          strokeWidth="1.6"
          strokeLinejoin="round"
          style={{ pathLength }}
        />
        <motion.path
          d="M32 32 L56 54 M88 32 L64 54 M88 88 L64 66 M32 88 L56 66"
          stroke={strokeSecondary}
          strokeWidth="1.2"
          strokeLinecap="round"
          style={{ pathLength: ringLength }}
        />
        {/* Center Gem */}
        <motion.circle
          cx="60"
          cy="60"
          r="5"
          fill={strokePrimary}
          style={{ scale: starScale, opacity: glowOpacity }}
        />
      </motion.svg>
    </div>
  );
}

/**
 * Scroll-drawn botanical gold ornament divider line between major acts.
 */
export function ScrollDrawnDivider() {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 92%", "center 60%"],
  });

  const lineScale = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const starScale = useTransform(scrollYProgress, [0.25, 1], [0.4, 1]);
  const starRotate = useTransform(scrollYProgress, [0, 1], [-45, 0]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="mx-auto flex max-w-md items-center justify-center gap-4 px-6 py-4"
    >
      <motion.span
        style={{ scaleX: lineScale }}
        className="h-px flex-1 origin-right bg-gradient-to-l from-[#ebd197] to-transparent"
      />
      <motion.span
        style={{ scale: starScale, rotate: starRotate }}
        className="font-serif-display text-xl text-[#ebd197]"
      >
        ✦
      </motion.span>
      <motion.span
        style={{ scaleX: lineScale }}
        className="h-px flex-1 origin-left bg-gradient-to-r from-[#ebd197] to-transparent"
      />
    </div>
  );
}
