"use client";

import { motion, type MotionValue, useTransform } from "framer-motion";
import { FastForward, Sparkles } from "lucide-react";
import { EVENT_CONFIG } from "@/config/event";
import { assetPath } from "@/lib/assets";

interface RealisticChristmasDoorProps {
  guestName?: string;
  active: boolean;
  doorLeftRotY: MotionValue<number>;
  doorRightRotY: MotionValue<number>;
  doorsOpacity: MotionValue<number>;
  doorCoverOpacity: MotionValue<number>;
  knockerScale: MotionValue<number>;
  knockerRotate: MotionValue<number>;
  lightBeamOpacity: MotionValue<number>;
  onOpenDoors: () => void;
  onSkip: () => void;
}

/**
 * Seamless 3D Opening Christmas Barn Door using the user's authentic rustic door photo:
 * - Splits `barn-door.webp` cleanly down the vertical center seam (50% left leaf, 50% right leaf)
 * - Swings both halves smoothly outward in 3D perspective (`rotateY: 0 -> ±106deg`) on click or scroll
 * - Volumetric golden Bethlehem light beam, radial shimmer & depth zoom pour through the opening doorway
 * - Displays the VIP personalized guest crest when opened via a custom Admin family link
 */
export function RealisticChristmasDoor({
  guestName,
  active,
  doorLeftRotY,
  doorRightRotY,
  doorsOpacity,
  doorCoverOpacity,
  knockerScale,
  knockerRotate,
  lightBeamOpacity,
  onOpenDoors,
  onSkip,
}: RealisticChristmasDoorProps) {
  const doorPhoto = assetPath("/images/barn-door.webp");
  // Volumetric golden light flare expands smoothly as the doors part
  const lightBeamScaleX = useTransform(doorLeftRotY, [0, -55, -108], [0.25, 4.5, 9]);
  const wrapperScale = useTransform(doorLeftRotY, [0, -108], [1, 1.07]);

  return (
    <motion.div
      style={{
        opacity: doorsOpacity,
        scale: wrapperScale,
        visibility: active ? "visible" : "hidden",
      }}
      className="perspective-1200 pointer-events-none absolute inset-0 z-30 overflow-hidden"
    >
      {/* Volumetric Golden Light Pouring Through the Opening Door Seam */}
      <motion.div
        style={{ opacity: lightBeamOpacity, scaleX: lightBeamScaleX }}
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-1/2 z-10 w-16 -translate-x-1/2 bg-gradient-to-r from-transparent via-[#fff3c2] to-transparent blur-xl"
      />
      <motion.div
        style={{ opacity: lightBeamOpacity }}
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 z-10 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-radial from-[#fff4c8]/70 via-[#f3d78e]/25 to-transparent blur-2xl"
      />

      {/* LEFT 3D SWINGING PHOTO DOOR LEAF (EXACT LEFT 50% OF BARN DOOR PHOTO) */}
      <motion.div
        style={{
          rotateY: doorLeftRotY,
          transformOrigin: "left center",
          transformStyle: "preserve-3d",
        }}
        className="absolute inset-y-0 left-0 z-20 w-1/2 overflow-hidden bg-[#120b07] shadow-[18px_0_55px_rgba(0,0,0,0.92)]"
      >
        {/* Desktop atmospheric blurred flanking backdrop */}
        <img
          src={doorPhoto}
          alt=""
          aria-hidden="true"
          className="hidden h-full w-[200%] max-w-none scale-110 object-cover object-center opacity-50 blur-2xl md:block"
        />
        {/* Crisp uncropped left 50% of the rustic Christmas door photo */}
        <img
          src={doorPhoto}
          alt="Left rustic wooden Christmas barn door with pine garland and warm lights"
          className="absolute top-0 left-0 h-full w-[200%] max-w-none object-cover object-center md:right-[-280px] md:left-auto md:w-[560px]"
        />
        {/* Subtle depth edge vignette & golden inner seam bevel */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/45 via-transparent to-black/15"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-[2px] bg-gradient-to-b from-[#f3d78e]/30 via-[#fff2cc]/75 to-[#f3d78e]/30"
        />
      </motion.div>

      {/* RIGHT 3D SWINGING PHOTO DOOR LEAF (EXACT RIGHT 50% OF BARN DOOR PHOTO) */}
      <motion.div
        style={{
          rotateY: doorRightRotY,
          transformOrigin: "right center",
          transformStyle: "preserve-3d",
        }}
        className="absolute inset-y-0 right-0 z-20 w-1/2 overflow-hidden bg-[#120b07] shadow-[-18px_0_55px_rgba(0,0,0,0.92)]"
      >
        {/* Desktop atmospheric blurred flanking backdrop */}
        <img
          src={doorPhoto}
          alt=""
          aria-hidden="true"
          className="hidden h-full w-[200%] max-w-none -translate-x-1/2 scale-110 object-cover object-center opacity-50 blur-2xl md:block"
        />
        {/* Crisp uncropped right 50% of the rustic Christmas door photo */}
        <img
          src={doorPhoto}
          alt="Right rustic wooden Christmas barn door with pine garland and warm lights"
          className="absolute top-0 -left-full h-full w-[200%] max-w-none object-cover object-center md:left-[-280px] md:w-[560px]"
        />
        {/* Subtle depth edge vignette & golden inner seam bevel */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-l from-black/45 via-transparent to-black/15"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-[2px] bg-gradient-to-b from-[#f3d78e]/30 via-[#fff2cc]/75 to-[#f3d78e]/30"
        />
      </motion.div>

      {/* FLOATING TRANSLUCENT OVERLAY: VIP PERSONALIZED CREST + GOLDEN STAR KNOCKER + OPEN CTA */}
      <motion.div
        style={{ opacity: doorCoverOpacity }}
        className="absolute inset-0 z-30 flex flex-col items-center justify-between px-5 pt-22 pb-22 text-center sm:pt-24 sm:pb-12"
      >
        {/* Top Translucent Glass Welcome Crest */}
        <div className="max-w-lg rounded-3xl border border-white/25 bg-[#120906]/68 px-5 py-3 shadow-[0_22px_50px_rgba(0,0,0,0.75)] backdrop-blur-xl backdrop-saturate-150 sm:px-7 sm:py-4">
          {guestName ? (
            <>
              <p className="inline-flex items-center gap-1.5 rounded-full border border-[#f3d78e]/70 bg-gradient-to-r from-[#7d0f22]/95 via-[#9e142b]/95 to-[#134a31]/95 px-4 py-1 text-[11px] font-extrabold tracking-[0.22em] text-[#fff2cc] uppercase shadow-md">
                <Sparkles className="h-3.5 w-3.5 text-[#f3d78e]" />
                Special Family Invitation For
                <Sparkles className="h-3.5 w-3.5 text-[#f3d78e]" />
              </p>
              <div className="mt-2 flex items-center justify-center gap-2.5">
                <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#f3d78e]" />
                <h2 className="font-serif-display text-4xl leading-tight font-bold italic drop-shadow-[0_4px_18px_rgba(0,0,0,0.95)] sm:text-5xl">
                  <span className="gold-shimmer">{guestName}</span>
                </h2>
                <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#f3d78e]" />
              </div>
              <p className="mt-1 text-sm font-semibold text-white">
                Manu &amp; Minu are saving a special place for you at our Christmas celebration!
              </p>
              <p className="mt-0.5 text-xs font-semibold tracking-wide text-[#f3d78e]">
                Fri, Dec 25 • 3:00 – 11:00 PM • Apex, NC
              </p>
            </>
          ) : (
            <>
              <p className="inline-flex items-center gap-2 rounded-full border border-[#f3d78e]/55 bg-[#6e0d1e]/90 px-3.5 py-0.5 text-[11px] font-bold tracking-[0.2em] text-[#fff2cc] uppercase">
                <Sparkles className="h-3 w-3 text-[#f3d78e]" />
                {EVENT_CONFIG.title}
              </p>
              <h2 className="font-serif-display mt-1.5 text-4xl leading-tight font-bold text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)] sm:text-5xl">
                <span className="gold-shimmer">Merry Christmas</span>
              </h2>
              <p className="mt-1 text-sm font-semibold text-[#fff2cc]">
                Fri, Dec 25 • 3:00 – 11:00 PM • Apex, NC
              </p>
            </>
          )}
        </div>

        {/* Center Glowing Golden Bethlehem Star "OPEN DOOR" Knocker */}
        <motion.button
          type="button"
          onClick={onOpenDoors}
          style={{ scale: knockerScale, rotate: knockerRotate }}
          aria-label="Open Christmas barn doors"
          className={`group relative mt-6 flex h-28 w-28 cursor-pointer items-center justify-center rounded-full transition hover:scale-108 active:scale-95 sm:h-32 sm:w-32 ${
            active ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          {/* Soft Pulsing Golden Halo Ring */}
          <span
            aria-hidden="true"
            className="absolute inset-0 animate-ping rounded-full bg-[#f3d78e]/25 [animation-duration:2.6s]"
          />
          <span
            aria-hidden="true"
            className="absolute -inset-2 rounded-full border border-[#f3d78e]/65 bg-black/35 backdrop-blur-md"
          />
          <div className="door-knocker-seal relative z-10 flex h-24 w-24 flex-col items-center justify-center rounded-full border-2 border-[#fff2cc]/90 sm:h-28 sm:w-28">
            <svg
              viewBox="0 0 40 40"
              fill="none"
              className="h-9 w-9 drop-shadow-[0_0_12px_rgba(255,244,205,0.95)]"
              aria-hidden="true"
            >
              <path
                d="M20 2 L23 16 L36 20 L23 24 L20 38 L17 24 L4 20 L17 16 Z"
                fill="#fff4d2"
              />
            </svg>
            <span className="mt-0.5 text-[10px] font-extrabold tracking-[0.22em] text-[#fff4d2] uppercase">
              Open Door
            </span>
          </div>
        </motion.button>

        {/* Bottom Open CTA + Skip Intro */}
        <div
          className={`flex flex-col items-center gap-2 ${
            active ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <button
            type="button"
            onClick={onOpenDoors}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-gradient-to-r from-[#871124] via-[#b81832] to-[#134a31] px-7 py-2.5 text-sm font-bold tracking-wider text-[#fff2cc] uppercase shadow-[0_14px_34px_rgba(0,0,0,0.85)] ring-1 ring-[#f3d78e]/85 transition hover:brightness-110 active:scale-95"
          >
            {guestName
              ? `Open Your Door, ${guestName}`
              : "Tap or Scroll to Open Doors"}
          </button>

          <button
            type="button"
            onClick={onSkip}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/55 px-4 py-1.5 text-xs font-semibold text-[#fff2cc] backdrop-blur-md transition hover:bg-black/75 hover:text-white"
          >
            Skip Intro
            <FastForward className="h-3.5 w-3.5" />
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
