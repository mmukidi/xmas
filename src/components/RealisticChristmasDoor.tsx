"use client";

import { motion, type MotionValue } from "framer-motion";
import { FastForward, Sparkles } from "lucide-react";
import { EVENT_CONFIG } from "@/config/event";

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

function GoldenHayTrim() {
  return (
    <svg
      viewBox="0 0 800 60"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute right-0 bottom-0 left-0 h-11 w-full opacity-90 sm:h-14"
    >
      <path
        d="M0 60 Q90 30 180 46 T360 38 T540 44 T720 34 L800 46 L800 60 Z"
        fill="#47260d"
        fillOpacity="0.82"
      />
      <g stroke="#e8c36e" strokeWidth="1.8" strokeLinecap="round" opacity="0.9">
        <path d="M26 60 L54 24 M42 60 L28 32 M78 60 L108 26 M122 60 L96 30 M172 60 L206 22 M212 60 L190 32 M268 60 L298 25 M318 60 L288 32 M376 60 L412 20 M422 60 L395 30 M476 60 L512 24 M532 60 L506 34 M586 60 L622 22 M642 60 L616 32 M696 60 L734 24 M752 60 L726 34" />
      </g>
      <g stroke="#fff0be" strokeWidth="1.2" strokeLinecap="round" opacity="0.75">
        <path d="M62 60 L84 32 M148 60 L172 30 M242 60 L262 34 M346 60 L368 28 M448 60 L472 32 M558 60 L582 28 M668 60 L692 32 M772 60 L792 34" />
      </g>
    </svg>
  );
}

/**
 * Realistic Carved Walnut Double Christmas Doors with:
 * - Sculpted multi-loop Red Velvet Christmas Bow & flowing ribbon tails
 * - Lush layered Pine Evergreen Wreath with twinkling fairy lights & holly berries
 * - Warm golden manger hay/grass accents & forged brass hardware
 * - Golden Bethlehem Star "OPEN DOOR" Knocker + "Skip Intro" button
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
  return (
    <motion.div
      style={{
        opacity: doorsOpacity,
        visibility: active ? "visible" : "hidden",
      }}
      className="perspective-1200 pointer-events-none absolute inset-0 z-30 overflow-hidden"
    >
      {/* Warm Bethlehem Golden Light Seam Glowing Behind Doors */}
      <motion.div
        style={{ opacity: lightBeamOpacity }}
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-1/2 z-10 w-12 -translate-x-1/2 bg-gradient-to-r from-transparent via-[#fff2b8] to-transparent blur-md"
      />

      {/* LEFT 3D SWINGING CARVED WALNUT DOOR */}
      <motion.div
        style={{
          rotateY: doorLeftRotY,
          transformOrigin: "left center",
          transformStyle: "preserve-3d",
        }}
        className="wood-door-left absolute inset-y-0 left-0 z-20 w-1/2 border-r-2 border-[#f3d78e]/75 shadow-[16px_0_50px_rgba(0,0,0,0.9)]"
      >
        {/* Top Evergreen & Red-Ribbon Arch Garland Swag */}
        <svg
          viewBox="0 0 260 90"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute top-11 right-0 left-0 h-20 w-full opacity-95"
        >
          <path
            d="M0 10 Q130 68 260 20"
            stroke="#0e3d28"
            strokeWidth="26"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M0 10 Q130 68 260 20"
            stroke="#196342"
            strokeWidth="15"
            strokeDasharray="12 7"
            fill="none"
          />
          <path
            d="M0 14 Q130 70 260 24"
            stroke="#b81730"
            strokeWidth="5"
            strokeDasharray="18 16"
            fill="none"
          />
          <circle cx="48" cy="28" r="3.5" fill="#fff2cc" />
          <circle cx="112" cy="46" r="4" fill="#c81d38" />
          <circle cx="176" cy="42" r="3.5" fill="#fff2cc" />
          <circle cx="232" cy="26" r="4" fill="#c81d38" />
        </svg>

        {/* Carved Beveled Recessed Wood Panels */}
        <div className="absolute inset-x-4 top-28 bottom-24 grid grid-rows-2 gap-4 sm:inset-x-10 sm:top-32 sm:bottom-24">
          <div className="rounded-xl border-2 border-[#230c04]/90 bg-black/18 shadow-[inset_0_3px_14px_rgba(0,0,0,0.7),0_1px_0_rgba(243,215,142,0.22)]">
            <div className="m-2.5 h-[calc(100%-20px)] rounded-lg border border-[#e3b978]/18" />
          </div>
          <div className="rounded-xl border-2 border-[#230c04]/90 bg-black/18 shadow-[inset_0_3px_14px_rgba(0,0,0,0.7),0_1px_0_rgba(243,215,142,0.22)]">
            <div className="m-2.5 h-[calc(100%-20px)] rounded-lg border border-[#e3b978]/18" />
          </div>
        </div>

        {/* Forged Brass Hinges & Handle */}
        <div className="absolute top-36 left-0 h-10 w-3 rounded-r bg-gradient-to-b from-[#f3d78e] to-[#7c5316]" />
        <div className="absolute bottom-32 left-0 h-10 w-3 rounded-r bg-gradient-to-b from-[#f3d78e] to-[#7c5316]" />
        <div className="absolute top-1/2 right-4 h-20 w-3 -translate-y-1/2 rounded-full border border-[#fff2cc]/75 bg-gradient-to-b from-[#fff2cc] via-[#d6ad52] to-[#7a5214] shadow-xl sm:right-7" />
        <GoldenHayTrim />
      </motion.div>

      {/* RIGHT 3D SWINGING CARVED WALNUT DOOR */}
      <motion.div
        style={{
          rotateY: doorRightRotY,
          transformOrigin: "right center",
          transformStyle: "preserve-3d",
        }}
        className="wood-door-right absolute inset-y-0 right-0 z-20 w-1/2 border-l-2 border-[#f3d78e]/75 shadow-[-16px_0_50px_rgba(0,0,0,0.9)]"
      >
        <svg
          viewBox="0 0 260 90"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute top-11 right-0 left-0 h-20 w-full -scale-x-100 opacity-95"
        >
          <path
            d="M0 10 Q130 68 260 20"
            stroke="#0e3d28"
            strokeWidth="26"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M0 10 Q130 68 260 20"
            stroke="#196342"
            strokeWidth="15"
            strokeDasharray="12 7"
            fill="none"
          />
          <path
            d="M0 14 Q130 70 260 24"
            stroke="#b81730"
            strokeWidth="5"
            strokeDasharray="18 16"
            fill="none"
          />
          <circle cx="48" cy="28" r="3.5" fill="#fff2cc" />
          <circle cx="112" cy="46" r="4" fill="#c81d38" />
          <circle cx="176" cy="42" r="3.5" fill="#fff2cc" />
          <circle cx="232" cy="26" r="4" fill="#c81d38" />
        </svg>

        <div className="absolute inset-x-4 top-28 bottom-24 grid grid-rows-2 gap-4 sm:inset-x-10 sm:top-32 sm:bottom-24">
          <div className="rounded-xl border-2 border-[#230c04]/90 bg-black/18 shadow-[inset_0_3px_14px_rgba(0,0,0,0.7),0_1px_0_rgba(243,215,142,0.22)]">
            <div className="m-2.5 h-[calc(100%-20px)] rounded-lg border border-[#e3b978]/18" />
          </div>
          <div className="rounded-xl border-2 border-[#230c04]/90 bg-black/18 shadow-[inset_0_3px_14px_rgba(0,0,0,0.7),0_1px_0_rgba(243,215,142,0.22)]">
            <div className="m-2.5 h-[calc(100%-20px)] rounded-lg border border-[#e3b978]/18" />
          </div>
        </div>

        <div className="absolute top-36 right-0 h-10 w-3 rounded-l bg-gradient-to-b from-[#f3d78e] to-[#7c5316]" />
        <div className="absolute bottom-32 right-0 h-10 w-3 rounded-l bg-gradient-to-b from-[#f3d78e] to-[#7c5316]" />
        <div className="absolute top-1/2 left-4 h-20 w-3 -translate-y-1/2 rounded-full border border-[#fff2cc]/75 bg-gradient-to-b from-[#fff2cc] via-[#d6ad52] to-[#7a5214] shadow-xl sm:left-7" />
        <GoldenHayTrim />
      </motion.div>

      {/* CENTER OVERLAY: REALISTIC PINE WREATH + SCULPTED RED VELVET BOW + STAR KNOCKER */}
      <motion.div
        style={{ opacity: doorCoverOpacity }}
        className="absolute inset-0 z-30 flex flex-col items-center justify-between px-5 pt-20 pb-22 text-center sm:pt-24 sm:pb-12"
      >
        <div className="max-w-md">
          <p className="inline-flex items-center gap-2 rounded-full border border-[#f3d78e]/65 bg-[#6e0d1e]/92 px-4 py-1 text-xs font-bold tracking-[0.2em] text-[#fff2cc] uppercase shadow-lg">
            <Sparkles className="h-3.5 w-3.5 text-[#f3d78e]" />
            {EVENT_CONFIG.title}
          </p>
          <h2 className="font-serif-display mt-2.5 text-4xl leading-tight font-bold text-[#fffaf2] drop-shadow-[0_6px_22px_rgba(0,0,0,0.92)] sm:text-6xl">
            {guestName ? (
              <>
                Welcome,{" "}
                <span className="gold-shimmer italic">{guestName}</span>
              </>
            ) : (
              <span className="gold-shimmer">Merry Christmas</span>
            )}
          </h2>
          <p className="mt-1 text-sm font-semibold text-[#fff2cc] drop-shadow-sm sm:text-base">
            Fri, Dec 25 • 3:00 – 11:00 PM • Apex, NC
          </p>
        </div>

        {/* Center Sculpted Red Velvet Bow + Lush Pine Wreath + Golden Star Door Knocker */}
        <motion.button
          type="button"
          onClick={onOpenDoors}
          style={{ scale: knockerScale, rotate: knockerRotate }}
          aria-label="Open wooden Christmas doors"
          className={`relative flex h-44 w-44 cursor-pointer items-center justify-center rounded-full transition hover:scale-105 active:scale-95 sm:h-52 sm:w-52 ${
            active ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <svg
            viewBox="0 0 240 260"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute -top-4 h-[118%] w-[112%] drop-shadow-[0_18px_32px_rgba(0,0,0,0.9)]"
          >
            <defs>
              <linearGradient id="velvetBowMain" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#e62844" />
                <stop offset="48%" stopColor="#9c1026" />
                <stop offset="100%" stopColor="#520612" />
              </linearGradient>
              <linearGradient id="velvetBowShadow" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#b8162f" />
                <stop offset="100%" stopColor="#450510" />
              </linearGradient>
            </defs>

            {/* Layered Lush Pine Evergreen Wreath */}
            <circle cx="120" cy="128" r="84" stroke="#092d1c" strokeWidth="30" />
            <circle cx="120" cy="128" r="84" stroke="#134e32" strokeWidth="22" strokeDasharray="14 5" />
            <circle cx="120" cy="128" r="84" stroke="#1d6e48" strokeWidth="12" strokeDasharray="7 8" />
            {/* Frosted Snow-Dusted Pine Tips */}
            <circle cx="120" cy="128" r="88" stroke="#fff8ee" strokeOpacity="0.32" strokeWidth="4" strokeDasharray="3 13" />
            {/* Golden Fairy Lights & Crimson Berries */}
            {[
              [42, 102], [52, 166], [82, 206], [158, 206], [188, 166], [198, 102], [66, 66], [174, 66],
            ].map(([cx, cy], i) => (
              <g key={`${cx}-${cy}`}>
                <circle cx={cx} cy={cy} r={i % 2 === 0 ? 7 : 5.5} fill={i % 2 === 0 ? "#d91e3a" : "#fff2b8"} stroke="#fff2cc" strokeWidth="1" />
                {i % 2 === 1 && <circle cx={cx} cy={cy} r="11" fill="#fff2b8" fillOpacity="0.28" />}
              </g>
            ))}

            {/* REALISTIC SCULPTED RED VELVET CHRISTMAS BOW AT TOP OF WREATH */}
            {/* Flowing Ribbon Tails */}
            <path
              d="M114 48 C96 74 84 96 76 116 L90 109 L96 122 C104 98 112 76 118 54 Z"
              fill="url(#velvetBowShadow)"
              stroke="#f3d78e"
              strokeOpacity="0.65"
              strokeWidth="1.2"
            />
            <path
              d="M126 48 C144 74 156 96 164 116 L150 109 L144 122 C136 98 128 76 122 54 Z"
              fill="url(#velvetBowShadow)"
              stroke="#f3d78e"
              strokeOpacity="0.65"
              strokeWidth="1.2"
            />
            {/* Sculpted Left Velvet Loop */}
            <path
              d="M118 42 C96 12 52 14 50 42 C48 68 88 68 118 48 Z"
              fill="url(#velvetBowMain)"
              stroke="#f3d78e"
              strokeOpacity="0.7"
              strokeWidth="1.3"
            />
            <path
              d="M112 44 C94 28 68 30 66 44 C66 54 92 54 112 46 Z"
              fill="#42040e"
              fillOpacity="0.45"
            />
            {/* Sculpted Right Velvet Loop */}
            <path
              d="M122 42 C144 12 188 14 190 42 C192 68 152 68 122 48 Z"
              fill="url(#velvetBowMain)"
              stroke="#f3d78e"
              strokeOpacity="0.7"
              strokeWidth="1.3"
            />
            <path
              d="M128 44 C146 28 172 30 174 44 C174 54 148 54 128 46 Z"
              fill="#42040e"
              fillOpacity="0.45"
            />
            {/* Center Velvet Knot */}
            <rect
              x="108"
              y="32"
              width="24"
              height="24"
              rx="8"
              fill="url(#velvetBowMain)"
              stroke="#fff0be"
              strokeWidth="1.5"
            />
          </svg>

          {/* Center Crimson & Gold Bethlehem Star Medallion */}
          <div className="door-knocker-seal relative z-10 mt-2 flex h-24 w-24 flex-col items-center justify-center rounded-full border-2 border-[#fff2cc]/90 sm:h-28 sm:w-28">
            <svg
              viewBox="0 0 40 40"
              fill="none"
              className="h-9 w-9 drop-shadow-[0_0_10px_rgba(255,244,205,0.95)]"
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

        {/* Bottom Open CTA + Skip Intro Button */}
        <div
          className={`flex flex-col items-center gap-2.5 ${
            active ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <button
            type="button"
            onClick={onOpenDoors}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-gradient-to-r from-[#871124] via-[#b81832] to-[#134a31] px-7 py-2.5 text-sm font-bold tracking-wider text-[#fff2cc] uppercase shadow-[0_14px_34px_rgba(0,0,0,0.8)] ring-1 ring-[#f3d78e]/80 transition hover:brightness-110 active:scale-95"
          >
            Tap or Scroll to Open Doors
          </button>

          <button
            type="button"
            onClick={onSkip}
            className="inline-flex items-center gap-1.5 rounded-full bg-black/45 px-4 py-1.5 text-xs font-semibold text-[#f8e7c2] backdrop-blur-sm transition hover:bg-black/65 hover:text-white"
          >
            Skip Intro
            <FastForward className="h-3.5 w-3.5" />
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
