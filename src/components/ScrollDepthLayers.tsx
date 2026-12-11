"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";

export function ScrollProgressThread() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX }}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 right-0 left-0 z-50 h-[2.5px] origin-left bg-gradient-to-r from-[#8f6b25] via-[#f5dfa9] to-[#d6b267] shadow-[0_0_12px_rgba(235,209,151,0.85)]"
    />
  );
}

/**
 * Fixed multi-depth atmospheric parallax backdrop:
 * - Deep candlelit gold halos drifting slowly with scroll
 * - Left & right evergreen pine botanical silhouettes moving at distinct parallax depths
 */
export function AmbientParallaxBackdrop() {
  const { scrollY } = useScroll();

  const orbTopY = useTransform(scrollY, [0, 3000], [0, -240]);
  const orbMidY = useTransform(scrollY, [0, 3000], [0, -420]);
  const leftBoughY = useTransform(scrollY, [0, 3000], [0, -180]);
  const leftBoughRotate = useTransform(scrollY, [0, 3000], [0, -6]);
  const rightBoughY = useTransform(scrollY, [0, 3000], [0, -320]);
  const rightBoughRotate = useTransform(scrollY, [0, 3000], [0, 7]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Warm Candlelight Golden Orbs */}
      <motion.div
        style={{ y: orbTopY }}
        className="absolute -top-32 left-1/2 h-[620px] w-[900px] -translate-x-1/2 rounded-full bg-radial from-[#d6b267]/16 via-[#1a4a35]/18 to-transparent blur-3xl"
      />
      <motion.div
        style={{ y: orbMidY }}
        className="absolute top-[52vh] -right-40 h-[540px] w-[540px] rounded-full bg-radial from-[#c99742]/14 via-[#8c232c]/10 to-transparent blur-3xl"
      />

      {/* Parallax Left Frosted Pine Silhouette */}
      <motion.svg
        style={{ y: leftBoughY, rotate: leftBoughRotate }}
        viewBox="0 0 260 420"
        fill="none"
        className="absolute top-[18vh] -left-16 hidden w-56 opacity-[0.18] lg:block xl:w-68"
      >
        <path
          d="M12 30C68 86 112 162 138 258C154 316 156 364 148 408"
          stroke="#d6b267"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M36 62C88 52 134 62 178 92M58 106C116 98 164 114 214 152M82 156C140 150 186 170 232 214M104 212C154 210 194 232 228 274M124 274C162 276 192 296 214 334M76 144C42 168 22 198 14 242M106 226C72 252 52 286 42 332"
          stroke="#ebd197"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <circle cx="178" cy="92" r="3" fill="#ebd197" />
        <circle cx="214" cy="152" r="2.5" fill="#ebd197" />
        <circle cx="232" cy="214" r="3" fill="#ebd197" />
      </motion.svg>

      {/* Parallax Right Frosted Pine Silhouette */}
      <motion.svg
        style={{ y: rightBoughY, rotate: rightBoughRotate }}
        viewBox="0 0 260 420"
        fill="none"
        className="absolute top-[46vh] -right-16 hidden w-60 opacity-[0.16] lg:block xl:w-72"
      >
        <path
          d="M248 24C194 84 150 162 124 260C108 318 106 364 114 408"
          stroke="#d6b267"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M224 58C170 48 122 60 80 94M202 104C144 96 94 114 46 154M178 156C120 150 74 172 28 216M156 214C106 212 66 234 32 276M136 276C98 278 68 298 46 336M184 146C218 170 238 202 246 244"
          stroke="#ebd197"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <circle cx="80" cy="94" r="2.8" fill="#ebd197" />
        <circle cx="46" cy="154" r="3.2" fill="#ebd197" />
        <circle cx="28" cy="216" r="2.4" fill="#ebd197" />
      </motion.svg>
    </div>
  );
}

interface ParallaxPhotoBandProps {
  imageSrc: string;
  imageAlt: string;
  eyebrow?: string;
  heading?: string;
  subtext?: string;
  minHeightClass?: string;
  children?: React.ReactNode;
}

/**
 * Full-bleed luxury photographic parallax chapter.
 * Image shifts vertically and zooms subtly as the user scrolls past,
 * while foreground content glides independently on a second depth plane.
 */
export function ParallaxPhotoBand({
  imageSrc,
  imageAlt,
  eyebrow,
  heading,
  subtext,
  minHeightClass = "min-h-[420px] sm:min-h-[520px]",
  children,
}: ParallaxPhotoBandProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const imageY = useTransform(scrollYProgress, [0, 1], ["-12%", "12%"]);
  const imageScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.14, 1.07, 1.02]);
  const contentY = useTransform(scrollYProgress, [0, 1], [28, -28]);

  return (
    <section
      ref={ref}
      className={`relative overflow-hidden ${minHeightClass} flex items-center justify-center`}
    >
      {/* Background Parallax Image Plane */}
      <motion.div
        style={{ y: imageY, scale: imageScale }}
        className="pointer-events-none absolute -inset-y-16 inset-x-0"
      >
        <img
          src={imageSrc}
          alt={imageAlt}
          className="h-full w-full object-cover object-center"
        />
      </motion.div>

      {/* Rich Atmospheric Vignette & Seamless Edge Feathering */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#06140e] via-[#06140e]/42 to-[#06140e]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-radial from-transparent via-[#06140e]/25 to-[#06140e]/80"
      />

      {/* Fine Champagne Gold Framing Hairlines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 top-6 h-px bg-gradient-to-r from-transparent via-[#d6b267]/45 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 bottom-6 h-px bg-gradient-to-r from-transparent via-[#d6b267]/45 to-transparent"
      />

      {/* Foreground Content Depth Plane */}
      <motion.div
        style={{ y: contentY }}
        className="relative z-10 mx-auto w-full max-w-5xl px-4 py-14 sm:px-6 sm:py-20"
      >
        {(eyebrow || heading || subtext) && (
          <div className="mx-auto mb-8 max-w-2xl text-center">
            {eyebrow && (
              <p className="text-[11px] font-semibold tracking-[0.28em] text-[#f3dfb0] uppercase drop-shadow-sm">
                {eyebrow}
              </p>
            )}
            {heading && (
              <h2 className="font-serif-display mt-2 text-3xl font-medium tracking-wide text-[#fcf9f2] drop-shadow-[0_4px_18px_rgba(0,0,0,0.65)] sm:text-5xl">
                {heading}
              </h2>
            )}
            {subtext && (
              <p className="mt-3 text-sm leading-relaxed text-[#e6dfd1]/90 drop-shadow-sm sm:text-base">
                {subtext}
              </p>
            )}
          </div>
        )}
        {children}
      </motion.div>
    </section>
  );
}

interface DepthLayerCardProps {
  children: React.ReactNode;
  className?: string;
  offsetY?: number;
}

export function DepthLayerCard({
  children,
  className = "",
  offsetY = 36,
}: DepthLayerCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: offsetY }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
