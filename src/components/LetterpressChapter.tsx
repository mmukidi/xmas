"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { EVENT_CONFIG } from "@/config/event";
import { ScrollDrawnStarCrest } from "./ScrollDrawnGraphic";

interface LetterpressChapterProps {
  guestName?: string;
}

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  passed: boolean;
}

function getTimeRemaining(targetIso: string): TimeRemaining {
  const diff = new Date(targetIso).getTime() - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, passed: true };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, passed: false };
}

function CornerFlourish({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 56 56"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M4 52V18C4 10.268 10.268 4 18 4H52"
        stroke="#c9a255"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M12 44V20C12 15.582 15.582 12 20 12H44"
        stroke="#c9a255"
        strokeOpacity="0.5"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <circle cx="12" cy="12" r="2.5" fill="#c9a255" />
    </svg>
  );
}

/**
 * ACT II: 3D Scroll-Tilted Cotton Letterpress Card
 * Pitches forward in real 3D perspective (rotateX 16deg -> 0deg, scale 0.9 -> 1)
 * as the user scrolls it into view, crowned by a scroll-drawn Bethlehem star crest.
 */
export function LetterpressChapter({ guestName }: LetterpressChapterProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "center center"],
  });

  const rotateX = useTransform(scrollYProgress, [0, 1], [15, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.91, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [48, 0]);
  const opacity = useTransform(scrollYProgress, [0, 0.45], [0.35, 1]);

  // Fast floating sparkle stars flanking the card
  const sparkleLeftY = useTransform(scrollYProgress, [0, 1], [80, -60]);
  const sparkleRightY = useTransform(scrollYProgress, [0, 1], [110, -85]);

  const [countdown, setCountdown] = useState<TimeRemaining | null>(null);

  useEffect(() => {
    setCountdown(getTimeRemaining(EVENT_CONFIG.dateIso));
    const timer = window.setInterval(() => {
      setCountdown(getTimeRemaining(EVENT_CONFIG.dateIso));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section
      id="letter"
      ref={sectionRef}
      className="perspective-1200 relative z-20 mx-auto max-w-4xl scroll-mt-20 px-4 py-14 sm:px-6 sm:py-24"
    >
      {/* Floating Fast-Parallax Golden Sparkle Accents */}
      <motion.span
        style={{ y: sparkleLeftY }}
        aria-hidden="true"
        className="pointer-events-none absolute top-16 left-2 z-30 font-serif-display text-3xl text-[#ebd197]/75 drop-shadow-[0_0_14px_rgba(235,209,151,0.7)] sm:-left-4 sm:text-4xl"
      >
        ✦
      </motion.span>
      <motion.span
        style={{ y: sparkleRightY }}
        aria-hidden="true"
        className="pointer-events-none absolute right-2 bottom-20 z-30 font-serif-display text-2xl text-[#ebd197]/70 drop-shadow-[0_0_14px_rgba(235,209,151,0.7)] sm:-right-4 sm:text-3xl"
      >
        ✦
      </motion.span>

      <motion.div
        style={{ rotateX, scale, y, opacity, transformOrigin: "bottom center" }}
        className="paper-card relative overflow-hidden rounded-[30px] px-5 py-10 text-[#152a20] sm:px-14 sm:py-16"
      >
        <CornerFlourish className="pointer-events-none absolute top-3.5 left-3.5 h-10 w-10 sm:top-5 sm:left-5 sm:h-14 sm:w-14" />
        <CornerFlourish className="pointer-events-none absolute top-3.5 right-3.5 h-10 w-10 rotate-90 sm:top-5 sm:right-5 sm:h-14 sm:w-14" />
        <CornerFlourish className="pointer-events-none absolute bottom-3.5 left-3.5 h-10 w-10 -rotate-90 sm:bottom-5 sm:left-5 sm:h-14 sm:w-14" />
        <CornerFlourish className="pointer-events-none absolute right-3.5 bottom-3.5 h-10 w-10 rotate-180 sm:right-5 sm:bottom-5 sm:h-14 sm:w-14" />

        {/* Scroll-Drawn Vector Bethlehem Star Crest */}
        <ScrollDrawnStarCrest variant="light" className="mb-3" />

        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-semibold tracking-[0.28em] text-[#8d6822] uppercase">
            {EVENT_CONFIG.greetingHeading}
          </p>

          <p className="font-serif-display mt-3 text-3xl font-medium text-[#0d271c] italic sm:text-4xl">
            {guestName ? `Dear ${guestName},` : "Dear Friends & Family,"}
          </p>

          <div className="my-5 flex items-center justify-center gap-4">
            <span className="h-px w-16 bg-gradient-to-r from-transparent to-[#cfa85b]" />
            <span className="font-serif-display text-lg text-[#b58a36]">✦</span>
            <span className="h-px w-16 bg-gradient-to-l from-transparent to-[#cfa85b]" />
          </div>

          <div className="space-y-4 text-left sm:text-center">
            {EVENT_CONFIG.greetingParagraphs.map((paragraph, idx) => (
              <p
                key={idx}
                className="text-[15px] leading-relaxed text-[#2c4036] sm:text-[17px]"
              >
                {paragraph}
              </p>
            ))}
          </div>

          <div className="mt-7">
            <p className="text-xs tracking-wide text-[#5f7068] sm:text-sm">
              {EVENT_CONFIG.closingLine}
            </p>
            <p className="font-serif-display mt-1 text-3xl font-semibold text-[#0d271c]">
              {EVENT_CONFIG.hosts}
            </p>
          </div>
        </div>

        {/* Candlelit Live Countdown Strip */}
        <div className="mx-auto mt-9 max-w-2xl rounded-2xl border border-[#cfa85b]/50 bg-gradient-to-br from-[#0e291e] via-[#0a1f16] to-[#06140e] px-4 py-5 text-[#fcf9f2] shadow-[0_20px_42px_-16px_rgba(7,22,16,0.75)] sm:px-6 sm:py-6">
          <p className="mb-3.5 text-center text-[10px] font-semibold tracking-[0.26em] text-[#ebd197] uppercase sm:text-[11px]">
            {countdown?.passed
              ? "The Celebration Has Begun"
              : "Counting Down to Christmas Eve"}
          </p>
          <div className="grid grid-cols-4 gap-2 sm:gap-4">
            {[
              { label: "Days", value: countdown ? countdown.days : "--" },
              { label: "Hours", value: countdown ? countdown.hours : "--" },
              { label: "Mins", value: countdown ? countdown.minutes : "--" },
              { label: "Secs", value: countdown ? countdown.seconds : "--" },
            ].map((unit) => (
              <div
                key={unit.label}
                className="rounded-xl border border-[#d6b267]/30 bg-[#143728]/80 py-2.5 text-center shadow-inner sm:py-3"
              >
                <div className="font-serif-display text-2xl font-semibold text-[#faecc8] sm:text-4xl">
                  {typeof unit.value === "number"
                    ? String(unit.value).padStart(2, "0")
                    : unit.value}
                </div>
                <div className="mt-0.5 text-[9px] font-semibold tracking-[0.18em] text-[#bdd0c7] uppercase sm:text-[10px]">
                  {unit.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
