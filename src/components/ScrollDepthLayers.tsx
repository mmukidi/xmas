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
      className="pointer-events-none fixed top-0 right-0 left-0 z-50 h-[2.5px] origin-left bg-gradient-to-r from-[#8a1529] via-[#fff0c4] to-[#d6b267] shadow-[0_0_14px_rgba(250,236,200,0.9)]"
    />
  );
}

export function AmbientParallaxBackdrop() {
  const { scrollY } = useScroll();
  const orbTopY = useTransform(scrollY, [0, 3500], [0, -240]);
  const orbMidY = useTransform(scrollY, [0, 3500], [0, -400]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <motion.div
        style={{ y: orbTopY }}
        className="absolute -top-32 left-1/2 h-[640px] w-[920px] -translate-x-1/2 rounded-full bg-radial from-[#b21f36]/22 via-[#6a0f1f]/18 to-transparent blur-3xl"
      />
      <motion.div
        style={{ y: orbMidY }}
        className="absolute top-[55vh] -right-36 h-[540px] w-[540px] rounded-full bg-radial from-[#d6b267]/16 via-[#8a1529]/14 to-transparent blur-3xl"
      />
    </div>
  );
}

interface ParallaxPhotoBandProps {
  imageSrc: string;
  imageAlt: string;
  minHeightClass?: string;
  children?: React.ReactNode;
}

export function ParallaxPhotoBand({
  imageSrc,
  imageAlt,
  minHeightClass = "min-h-[680px]",
  children,
}: ParallaxPhotoBandProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const imageY = useTransform(scrollYProgress, [0, 1], ["-10%", "10%"]);
  const imageScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.14, 1.07, 1.02]);

  return (
    <section
      ref={ref}
      className={`relative overflow-hidden ${minHeightClass} flex items-center justify-center`}
    >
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

      {/* Rich Royal Ruby Atmospheric Vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#130205] via-[#26050c]/58 to-[#130205]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-radial from-transparent via-[#1c0308]/30 to-[#130205]/85"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 top-6 h-px bg-gradient-to-r from-transparent via-[#ebd197]/45 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 bottom-6 h-px bg-gradient-to-r from-transparent via-[#ebd197]/45 to-transparent"
      />

      <div className="relative z-10 mx-auto w-full max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
        {children}
      </div>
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
  offsetY = 34,
}: DepthLayerCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: offsetY }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
