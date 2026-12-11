"use client";

import { motion } from "framer-motion";

interface ChristmasStarGraphicProps {
  size?: "sm" | "md" | "lg" | "hero";
  className?: string;
}

const SIZE_CLASSES = {
  sm: "h-12 w-12",
  md: "h-20 w-20",
  lg: "h-28 w-28 sm:h-32 sm:w-32",
  hero: "h-32 w-32 sm:h-44 sm:w-44",
};

/**
 * Radiant Golden Bethlehem Christmas Star with rotating celestial rays,
 * pulsing aura, faceted 8-point gold geometry, and twinkling satellite sparks.
 */
export function ChristmasStarGraphic({
  size = "md",
  className = "",
}: ChristmasStarGraphicProps) {
  return (
    <div
      aria-hidden="true"
      className={`relative mx-auto flex items-center justify-center ${SIZE_CLASSES[size]} ${className}`}
    >
      {/* Pulsing Golden Starlight Aura */}
      <motion.div
        animate={{ scale: [0.92, 1.12, 0.92], opacity: [0.45, 0.8, 0.45] }}
        transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute inset-0 rounded-full bg-radial from-[#fff2c8]/55 via-[#ebd197]/22 to-transparent blur-xl"
      />

      {/* Slowly Rotating Celestial Light Rays */}
      <motion.svg
        animate={{ rotate: 360 }}
        transition={{ duration: 48, repeat: Infinity, ease: "linear" }}
        viewBox="0 0 200 200"
        fill="none"
        className="absolute inset-0 h-full w-full opacity-70"
      >
        <circle
          cx="100"
          cy="100"
          r="76"
          stroke="#ebd197"
          strokeOpacity="0.35"
          strokeWidth="1"
          strokeDasharray="3 7"
        />
        <line x1="100" y1="8" x2="100" y2="192" stroke="#faecc8" strokeOpacity="0.35" strokeWidth="1" />
        <line x1="8" y1="100" x2="192" y2="100" stroke="#faecc8" strokeOpacity="0.35" strokeWidth="1" />
        <line x1="34" y1="34" x2="166" y2="166" stroke="#d6b267" strokeOpacity="0.28" strokeWidth="1" />
        <line x1="166" y1="34" x2="34" y2="166" stroke="#d6b267" strokeOpacity="0.28" strokeWidth="1" />
      </motion.svg>

      {/* Main Faceted 8-Point Golden Bethlehem Star */}
      <motion.svg
        animate={{ scale: [1, 1.04, 1] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
        viewBox="0 0 200 200"
        fill="none"
        className="relative z-10 h-full w-full drop-shadow-[0_0_24px_rgba(250,236,200,0.85)]"
      >
        <defs>
          <linearGradient id="xmasStarGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fff9e6" />
            <stop offset="45%" stopColor="#f2d282" />
            <stop offset="100%" stopColor="#b8842a" />
          </linearGradient>
          <linearGradient id="xmasStarInner" x1="1" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="60%" stopColor="#f6df9e" />
            <stop offset="100%" stopColor="#d49e42" />
          </linearGradient>
        </defs>

        {/* Secondary diagonal star */}
        <path
          d="M100 42 L112 88 L158 100 L112 112 L100 158 L88 112 L42 100 L88 88 Z"
          transform="rotate(45 100 100)"
          fill="url(#xmasStarGold)"
          fillOpacity="0.65"
        />

        {/* Primary tall Christmas Star (Bethlehem elongation on bottom ray) */}
        <path
          d="M100 12 L113 84 L178 100 L113 116 L100 192 L87 116 L22 100 L87 84 Z"
          fill="url(#xmasStarGold)"
          stroke="#fff6d6"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />

        {/* Inner Luminous Core */}
        <path
          d="M100 44 L108 91 L148 100 L108 109 L100 156 L92 109 L52 100 L92 91 Z"
          fill="url(#xmasStarInner)"
        />
        <circle cx="100" cy="100" r="7" fill="#ffffff" />

        {/* Twinkling Satellite Sparkles */}
        <circle cx="48" cy="48" r="2.6" fill="#fff3ce" />
        <circle cx="152" cy="48" r="2.2" fill="#fff3ce" />
        <circle cx="152" cy="152" r="2.6" fill="#fff3ce" />
        <circle cx="48" cy="152" r="2.2" fill="#fff3ce" />
      </motion.svg>
    </div>
  );
}
