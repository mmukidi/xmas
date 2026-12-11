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

/**
 * Weathered Raw Barn Wood Cross-Bracing ("Z" & "X" Timber Battens) + Forged Iron Bolts
 */
function BarnWoodBracing({ side }: { side: "left" | "right" }) {
  const isLeft = side === "left";
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-3 top-24 bottom-20 sm:inset-x-7 sm:top-28 sm:bottom-20"
    >
      {/* Outer Raw Timber Border Stile & Rails */}
      <div className="relative h-full w-full overflow-hidden rounded-[4px] border-[10px] border-[#3c2718] shadow-[inset_0_4px_20px_rgba(0,0,0,0.75),0_2px_0_rgba(230,194,150,0.16)] sm:border-[14px]">
        {/* Subtle Natural Wood Knots */}
        <div className="absolute top-[18%] left-[26%] h-7 w-4 rounded-full bg-[#24150b]/55 blur-[1px]" />
        <div className="absolute top-[64%] right-[24%] h-9 w-5 rounded-full bg-[#24150b]/50 blur-[1px]" />
        <div className="absolute bottom-[22%] left-[38%] h-6 w-3.5 rounded-full bg-[#24150b]/45 blur-[1px]" />

        {/* Horizontal Middle Barn Timber Cross-Rail */}
        <div className="barn-batten absolute inset-x-0 top-1/2 h-6 -translate-y-1/2 border-y border-[#1f1208] sm:h-8" />

        {/* Upper Diagonal Raw Timber Brace */}
        <div
          className={`barn-batten absolute top-[22%] -left-10 -right-10 h-5 border-y border-[#1f1208] sm:h-7 ${
            isLeft ? "rotate-[28deg]" : "-rotate-[28deg]"
          }`}
        />

        {/* Lower Diagonal Raw Timber Brace (classic X / Z barn door pattern) */}
        <div
          className={`barn-batten absolute bottom-[22%] -left-10 -right-10 h-5 border-y border-[#1f1208] sm:h-7 ${
            isLeft ? "-rotate-[28deg]" : "rotate-[28deg]"
          }`}
        />

        {/* Hammered Black Iron Corner Bolts */}
        {[
          "top-2 left-2",
          "top-2 right-2",
          "bottom-2 left-2",
          "bottom-2 right-2",
          "top-1/2 left-2 -translate-y-1/2",
          "top-1/2 right-2 -translate-y-1/2",
        ].map((pos) => (
          <span
            key={pos}
            className={`absolute ${pos} h-2.5 w-2.5 rounded-full bg-[#191716] shadow-[inset_0_1px_1px_rgba(255,255,255,0.28),0_1px_2px_rgba(0,0,0,0.8)]`}
          />
        ))}
      </div>
    </div>
  );
}

/**
 * Natural Pine Garland Swag with Pinecones, Crimson Holly Berries & Twinkling Warm Lights
 */
function BarnChristmasGarland({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 280 105"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`pointer-events-none absolute top-11 right-0 left-0 h-22 w-full opacity-95 drop-shadow-[0_8px_14px_rgba(0,0,0,0.75)] ${
        flip ? "-scale-x-100" : ""
      }`}
    >
      {/* Deep Spruce Base Boughs */}
      <path
        d="M-6 12 Q140 78 286 22"
        stroke="#0c3422"
        strokeWidth="30"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M-6 12 Q140 78 286 22"
        stroke="#18593a"
        strokeWidth="18"
        strokeDasharray="11 6"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M-6 15 Q140 80 286 25"
        stroke="#27754f"
        strokeWidth="9"
        strokeDasharray="5 9"
        strokeLinecap="round"
        fill="none"
      />
      {/* Red Christmas Ribbon Weave */}
      <path
        d="M-4 15 Q140 80 284 25"
        stroke="#a8142b"
        strokeWidth="5.5"
        strokeDasharray="16 20"
        fill="none"
      />
      {/* Natural Brown Pinecones */}
      <ellipse cx="64" cy="36" rx="7" ry="10" transform="rotate(-22 64 36)" fill="#5c381e" stroke="#2d180a" strokeWidth="1.2" />
      <ellipse cx="166" cy="49" rx="7" ry="10" transform="rotate(18 166 49)" fill="#5c381e" stroke="#2d180a" strokeWidth="1.2" />
      <ellipse cx="238" cy="34" rx="6.5" ry="9.5" transform="rotate(-14 238 34)" fill="#5c381e" stroke="#2d180a" strokeWidth="1.2" />
      {/* Warm Fairy Lights */}
      {[
        [34, 24],
        [98, 44],
        [136, 52],
        [198, 44],
        [262, 26],
      ].map(([cx, cy]) => (
        <g key={`${cx}-${cy}`}>
          <circle cx={cx} cy={cy} r="7" fill="#fff2b8" fillOpacity="0.28" />
          <circle cx={cx} cy={cy} r="3" fill="#fff8dc" />
        </g>
      ))}
      {/* Red Holly Berries */}
      <circle cx="114" cy="48" r="4" fill="#cc1a35" />
      <circle cx="121" cy="51" r="3.5" fill="#9c1026" />
      <circle cx="214" cy="39" r="4" fill="#cc1a35" />
      <circle cx="220" cy="42" r="3.5" fill="#9c1026" />
    </svg>
  );
}

/**
 * Natural Golden Hay / Manger Straw Trim along the Barn Door Threshold
 */
function GoldenHayTrim() {
  return (
    <svg
      viewBox="0 0 800 58"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute right-0 bottom-0 left-0 h-11 w-full opacity-90 sm:h-13"
    >
      <path
        d="M0 58 Q90 30 180 46 T360 38 T540 44 T720 34 L800 46 L800 58 Z"
        fill="#3a210d"
        fillOpacity="0.85"
      />
      <g stroke="#d8b05c" strokeWidth="1.7" strokeLinecap="round" opacity="0.88">
        <path d="M26 58 L54 24 M42 58 L28 32 M78 58 L108 26 M122 58 L96 30 M172 58 L206 22 M212 58 L190 32 M268 58 L298 25 M318 58 L288 32 M376 58 L412 20 M422 58 L395 30 M476 58 L512 24 M532 58 L506 34 M586 58 L622 22 M642 58 L616 32 M696 58 L734 24 M752 58 L726 34" />
      </g>
      <g stroke="#f5dfa0" strokeWidth="1.1" strokeLinecap="round" opacity="0.72">
        <path d="M62 58 L84 32 M148 58 L172 30 M242 58 L262 34 M346 58 L368 28 M448 58 L472 32 M558 58 L582 28 M668 58 L692 32 M772 58 L792 34" />
      </g>
    </svg>
  );
}

/**
 * Realistic Raw Old Barn Double Doors with Authentic Christmas Front-Door Decor:
 * - Weathered vertical barn-wood planks, knots, diagonal cross-bracing & black iron strap hinges
 * - Natural pine & pinecone garland draped across the top with warm fairy lights
 * - Lush evergreen Christmas wreath with sculpted red velvet bow, pinecones, berries & golden jingle bells
 * - Bethlehem Star "OPEN DOOR" Knocker + "Skip Intro" (both start the Christmas background music!)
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
      {/* Warm Candlelit Golden Seam Glowing Between the Raw Barn Doors */}
      <motion.div
        style={{ opacity: lightBeamOpacity }}
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-1/2 z-10 w-10 -translate-x-1/2 bg-gradient-to-r from-transparent via-[#fff0b3] to-transparent blur-md"
      />

      {/* LEFT 3D SWINGING RAW BARN DOOR */}
      <motion.div
        style={{
          rotateY: doorLeftRotY,
          transformOrigin: "left center",
          transformStyle: "preserve-3d",
        }}
        className="barn-door-left absolute inset-y-0 left-0 z-20 w-1/2 border-r-[3px] border-[#1f1208] shadow-[18px_0_52px_rgba(0,0,0,0.92)]"
      >
        <BarnChristmasGarland />
        <BarnWoodBracing side="left" />

        {/* Forged Black Iron Barn Strap Hinges */}
        <div className="iron-strap absolute top-32 left-0 flex h-5 w-16 items-center justify-around rounded-r-full px-2 sm:w-24">
          <span className="h-1.5 w-1.5 rounded-full bg-[#524e4b]" />
          <span className="h-1.5 w-1.5 rounded-full bg-[#524e4b]" />
          <span className="h-1.5 w-1.5 rounded-full bg-[#524e4b]" />
        </div>
        <div className="iron-strap absolute bottom-28 left-0 flex h-5 w-16 items-center justify-around rounded-r-full px-2 sm:w-24">
          <span className="h-1.5 w-1.5 rounded-full bg-[#524e4b]" />
          <span className="h-1.5 w-1.5 rounded-full bg-[#524e4b]" />
          <span className="h-1.5 w-1.5 rounded-full bg-[#524e4b]" />
        </div>

        {/* Forged Black Iron Barn Door Handle */}
        <div className="iron-strap absolute top-1/2 right-3.5 h-24 w-3 -translate-y-1/2 rounded-full sm:right-6" />
        <GoldenHayTrim />
      </motion.div>

      {/* RIGHT 3D SWINGING RAW BARN DOOR */}
      <motion.div
        style={{
          rotateY: doorRightRotY,
          transformOrigin: "right center",
          transformStyle: "preserve-3d",
        }}
        className="barn-door-right absolute inset-y-0 right-0 z-20 w-1/2 border-l-[3px] border-[#1f1208] shadow-[-18px_0_52px_rgba(0,0,0,0.92)]"
      >
        <BarnChristmasGarland flip />
        <BarnWoodBracing side="right" />

        {/* Forged Black Iron Barn Strap Hinges */}
        <div className="iron-strap absolute top-32 right-0 flex h-5 w-16 items-center justify-around rounded-l-full px-2 sm:w-24">
          <span className="h-1.5 w-1.5 rounded-full bg-[#524e4b]" />
          <span className="h-1.5 w-1.5 rounded-full bg-[#524e4b]" />
          <span className="h-1.5 w-1.5 rounded-full bg-[#524e4b]" />
        </div>
        <div className="iron-strap absolute bottom-28 right-0 flex h-5 w-16 items-center justify-around rounded-l-full px-2 sm:w-24">
          <span className="h-1.5 w-1.5 rounded-full bg-[#524e4b]" />
          <span className="h-1.5 w-1.5 rounded-full bg-[#524e4b]" />
          <span className="h-1.5 w-1.5 rounded-full bg-[#524e4b]" />
        </div>

        {/* Forged Black Iron Barn Door Handle */}
        <div className="iron-strap absolute top-1/2 left-3.5 h-24 w-3 -translate-y-1/2 rounded-full sm:left-6" />
        <GoldenHayTrim />
      </motion.div>

      {/* CENTER OVERLAY: NATURAL PINE WREATH + PINECONES + RED BOW + JINGLE BELLS + STAR KNOCKER */}
      <motion.div
        style={{ opacity: doorCoverOpacity }}
        className="absolute inset-0 z-30 flex flex-col items-center justify-between px-5 pt-22 pb-22 text-center sm:pt-24 sm:pb-12"
      >
        <div className="max-w-lg rounded-3xl border border-[#f3d78e]/55 bg-[#1b0b06]/78 px-5 py-3.5 shadow-[0_22px_50px_rgba(0,0,0,0.8)] backdrop-blur-md sm:px-7 sm:py-4">
          {guestName ? (
            <>
              <p className="inline-flex items-center gap-1.5 rounded-full border border-[#f3d78e]/70 bg-gradient-to-r from-[#7d0f22] via-[#9e142b] to-[#134a31] px-4 py-1 text-[11px] font-extrabold tracking-[0.22em] text-[#fff2cc] uppercase shadow-md">
                <Sparkles className="h-3.5 w-3.5 text-[#f3d78e]" />
                Special Family Invitation For
                <Sparkles className="h-3.5 w-3.5 text-[#f3d78e]" />
              </p>
              <div className="mt-2 flex items-center justify-center gap-2.5">
                <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#f3d78e]" />
                <h2 className="font-serif-display text-4xl leading-tight font-bold italic drop-shadow-[0_4px_18px_rgba(0,0,0,0.95)] sm:text-6xl">
                  <span className="gold-shimmer">{guestName}</span>
                </h2>
                <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#f3d78e]" />
              </div>
              <p className="mt-1.5 text-sm font-semibold text-[#fff5d8]">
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
              <h2 className="font-serif-display mt-1.5 text-4xl leading-tight font-bold text-[#fffaf2] drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)] sm:text-5xl">
                <span className="gold-shimmer">Merry Christmas</span>
              </h2>
              <p className="mt-1 text-sm font-semibold text-[#fff2cc]">
                Fri, Dec 25 • 3:00 – 11:00 PM • Apex, NC
              </p>
            </>
          )}
        </div>

        {/* Center Natural Evergreen Christmas Wreath + Red Velvet Bow + Pinecones + Jingle Bells */}
        <motion.button
          type="button"
          onClick={onOpenDoors}
          style={{ scale: knockerScale, rotate: knockerRotate }}
          aria-label="Open barn Christmas doors"
          className={`relative flex h-48 w-48 cursor-pointer items-center justify-center rounded-full transition hover:scale-105 active:scale-95 sm:h-56 sm:w-56 ${
            active ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <svg
            viewBox="0 0 240 264"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute -top-4 h-[118%] w-[112%] drop-shadow-[0_20px_34px_rgba(0,0,0,0.92)]"
          >
            <defs>
              <linearGradient id="barnBowMain" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#df243f" />
                <stop offset="48%" stopColor="#940e24" />
                <stop offset="100%" stopColor="#4c0612" />
              </linearGradient>
              <linearGradient id="barnBowTail" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#b0152d" />
                <stop offset="100%" stopColor="#42050f" />
              </linearGradient>
              <radialGradient id="jingleBell" cx="35%" cy="30%" r="65%">
                <stop offset="0%" stopColor="#fff6d1" />
                <stop offset="55%" stopColor="#d9ab49" />
                <stop offset="100%" stopColor="#855a14" />
              </radialGradient>
            </defs>

            {/* Layered Natural Pine & Cedar Wreath Boughs */}
            <circle cx="120" cy="132" r="84" stroke="#0b2e1d" strokeWidth="34" />
            <circle cx="120" cy="132" r="84" stroke="#154d31" strokeWidth="24" strokeDasharray="13 5" />
            <circle cx="120" cy="132" r="84" stroke="#226e48" strokeWidth="13" strokeDasharray="6 8" />
            {/* Soft Frosted Tips */}
            <circle cx="120" cy="132" r="90" stroke="#f8efe2" strokeOpacity="0.24" strokeWidth="3.5" strokeDasharray="3 14" />

            {/* Realistic Brown Pinecones around Wreath */}
            <ellipse cx="52" cy="96" rx="8" ry="11" transform="rotate(-35 52 96)" fill="#5c381e" stroke="#261307" strokeWidth="1.2" />
            <ellipse cx="188" cy="96" rx="8" ry="11" transform="rotate(35 188 96)" fill="#5c381e" stroke="#261307" strokeWidth="1.2" />
            <ellipse cx="64" cy="190" rx="8" ry="11" transform="rotate(28 64 190)" fill="#5c381e" stroke="#261307" strokeWidth="1.2" />
            <ellipse cx="176" cy="190" rx="8" ry="11" transform="rotate(-28 176 190)" fill="#5c381e" stroke="#261307" strokeWidth="1.2" />

            {/* Clusters of Crimson Holly Berries & Warm Fairy Lights */}
            {[
              [40, 138],
              [90, 212],
              [150, 212],
              [200, 138],
              [70, 74],
              [170, 74],
            ].map(([cx, cy], i) => (
              <g key={`${cx}-${cy}`}>
                {i % 2 === 0 ? (
                  <>
                    <circle cx={cx} cy={cy} r="5.5" fill="#d41c38" stroke="#fff2cc" strokeWidth="0.7" />
                    <circle cx={cx + 6} cy={cy + 4} r="4.5" fill="#a81228" />
                  </>
                ) : (
                  <>
                    <circle cx={cx} cy={cy} r="10" fill="#fff2b8" fillOpacity="0.28" />
                    <circle cx={cx} cy={cy} r="4" fill="#fff8dd" />
                  </>
                )}
              </g>
            ))}

            {/* Two Golden Brass Jingle Bells hanging at bottom of wreath */}
            <circle cx="111" cy="214" r="9.5" fill="url(#jingleBell)" stroke="#4c3109" strokeWidth="1" />
            <path d="M107 217 L115 217" stroke="#4c3109" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="129" cy="214" r="9.5" fill="url(#jingleBell)" stroke="#4c3109" strokeWidth="1" />
            <path d="M125 217 L133 217" stroke="#4c3109" strokeWidth="1.6" strokeLinecap="round" />

            {/* Classic Front-Door Red Velvet Christmas Bow */}
            <path
              d="M114 48 C96 76 84 98 76 118 L90 111 L96 124 C104 100 112 78 118 54 Z"
              fill="url(#barnBowTail)"
              stroke="#f3d78e"
              strokeOpacity="0.6"
              strokeWidth="1.1"
            />
            <path
              d="M126 48 C144 76 156 98 164 118 L150 111 L144 124 C136 100 128 78 122 54 Z"
              fill="url(#barnBowTail)"
              stroke="#f3d78e"
              strokeOpacity="0.6"
              strokeWidth="1.1"
            />
            <path
              d="M118 42 C96 12 52 14 50 42 C48 68 88 68 118 48 Z"
              fill="url(#barnBowMain)"
              stroke="#f3d78e"
              strokeOpacity="0.65"
              strokeWidth="1.2"
            />
            <path
              d="M112 44 C94 28 68 30 66 44 C66 54 92 54 112 46 Z"
              fill="#42040e"
              fillOpacity="0.45"
            />
            <path
              d="M122 42 C144 12 188 14 190 42 C192 68 152 68 122 48 Z"
              fill="url(#barnBowMain)"
              stroke="#f3d78e"
              strokeOpacity="0.65"
              strokeWidth="1.2"
            />
            <path
              d="M128 44 C146 28 172 30 174 44 C174 54 148 54 128 46 Z"
              fill="#42040e"
              fillOpacity="0.45"
            />
            <rect
              x="108"
              y="32"
              width="24"
              height="24"
              rx="8"
              fill="url(#barnBowMain)"
              stroke="#fff0be"
              strokeWidth="1.4"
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
            className="inline-flex items-center gap-1.5 rounded-full bg-black/55 px-4 py-1.5 text-xs font-semibold text-[#f8e7c2] backdrop-blur-sm transition hover:bg-black/75 hover:text-white"
          >
            Skip Intro
            <FastForward className="h-3.5 w-3.5" />
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
