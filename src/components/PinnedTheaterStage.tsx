"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import {
  BellRing,
  Calendar,
  ChevronDown,
  Clock,
  ExternalLink,
  Lock,
  MapPin,
  Sparkles,
} from "lucide-react";
import { EVENT_CONFIG } from "@/config/event";
import { assetPath } from "@/lib/assets";
import { buildGoogleCalendarUrl, downloadIcsFile } from "@/lib/calendar";
import { ChristmasStarGraphic } from "./ChristmasStarGraphic";
import { RsvpForm } from "./RsvpForm";

interface PinnedTheaterStageProps {
  guestName?: string;
  onYesCelebrate: () => void;
  jumpToRsvpSignal: number;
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
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    passed: false,
  };
}

const SCENES = [
  { id: 0, label: "Doors", progress: 0 },
  { id: 1, label: "Welcome", progress: 0.25 },
  { id: 2, label: "Message", progress: 0.51 },
  { id: 3, label: "Timetable", progress: 0.76 },
  { id: 4, label: "RSVP", progress: 1.0 },
];

/**
 * Pine Evergreen & Red Holly Botanical Corner with subtle golden straw accents
 */
function HollyCorner({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 110 110"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M8 8 C34 8 56 20 74 40 C50 42 30 34 8 8 Z"
        fill="#145238"
        stroke="#f3d78e"
        strokeOpacity="0.55"
        strokeWidth="1"
      />
      <path
        d="M8 8 C8 36 18 58 38 76 C42 52 32 30 8 8 Z"
        fill="#0f422b"
        stroke="#f3d78e"
        strokeOpacity="0.55"
        strokeWidth="1"
      />
      <path
        d="M20 12 C48 4 74 8 96 18 C74 28 48 28 20 12 Z"
        fill="#1a6644"
        fillOpacity="0.88"
        stroke="#f3d78e"
        strokeOpacity="0.45"
        strokeWidth="0.9"
      />
      {/* Golden manger grass wisps */}
      <path
        d="M12 20 Q42 14 78 24 M16 28 Q36 44 58 64"
        stroke="#e5bd67"
        strokeOpacity="0.7"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <circle cx="22" cy="22" r="6" fill="#c81d38" stroke="#fff2cc" strokeWidth="1" />
      <circle cx="33" cy="17" r="5" fill="#9e142a" stroke="#fff2cc" strokeWidth="0.9" />
      <circle cx="17" cy="33" r="5" fill="#b31830" stroke="#fff2cc" strokeWidth="0.9" />
      <path d="M58 14 L60 20 L66 22 L60 24 L58 30 L56 24 L50 22 L56 20 Z" fill="#fff2cc" />
    </svg>
  );
}

/**
 * Golden Manger Grass / Hay Decorative Trim along the base of the wooden Christmas doors
 */
function GoldenHayTrim() {
  return (
    <svg
      viewBox="0 0 800 56"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute right-0 bottom-0 left-0 h-10 w-full opacity-85 sm:h-12"
    >
      <path
        d="M0 56 Q80 28 160 44 T320 38 T480 42 T640 34 T800 46 L800 56 Z"
        fill="#4d2b10"
        fillOpacity="0.75"
      />
      <g stroke="#e6c06d" strokeWidth="1.6" strokeLinecap="round" opacity="0.85">
        <path d="M30 56 L58 24 M45 56 L32 30 M78 56 L108 26 M120 56 L96 28 M170 56 L205 22 M210 56 L190 30 M265 56 L295 25 M315 56 L288 30 M375 56 L410 20 M420 56 L395 28 M475 56 L510 24 M530 56 L505 32 M585 56 L620 22 M640 56 L615 30 M695 56 L732 24 M750 56 L725 32" />
      </g>
      <g stroke="#f8e5aa" strokeWidth="1.1" strokeLinecap="round" opacity="0.7">
        <path d="M62 56 L84 32 M148 56 L172 30 M242 56 L262 34 M346 56 L368 28 M448 56 L472 32 M558 56 L582 28 M668 56 L692 32 M772 56 L792 34" />
      </g>
    </svg>
  );
}

/**
 * 5-Scene Pinned "Page Stays Still" Bethlehem & Christmas Home Experience:
 * - Scene 0: 3D Rustic Wooden Double Doors with Pine Wreath, Golden Hay & Bethlehem Star Knocker!
 * - Scene 1: Doors swing wide open revealing Manu & Minu's photo + Christmas Star + Fireworks!
 * - Scene 2: Warm Christmas Message & Live Countdown over Bethlehem Wood/Nativity & Snow-Flocked Tree!
 * - Scene 3: Party Timetable (Kids Games, Family Games, Feast & Hangout) + Apex NC Maps & Calendar!
 * - Scene 4: Simple Veg/Non-Veg Adults & Kids RSVP — Final Scene (Page Stops Cleanly Here!).
 */
export function PinnedTheaterStage({
  guestName,
  onYesCelebrate,
  jumpToRsvpSignal,
}: PinnedTheaterStageProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const celebratedOpenRef = useRef(false);
  const rawProgress = useMotionValue(0);
  const progress = useSpring(rawProgress, {
    stiffness: 200,
    damping: 30,
    mass: 0.34,
  });

  const [activeScene, setActiveScene] = useState(0);
  const [countdown, setCountdown] = useState<TimeRemaining | null>(null);
  const gcalUrl = buildGoogleCalendarUrl();

  useEffect(() => {
    setCountdown(getTimeRemaining(EVENT_CONFIG.dateIso));
    const timer = window.setInterval(() => {
      setCountdown(getTimeRemaining(EVENT_CONFIG.dateIso));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const jumpToProgress = (targetProgress: number) => {
    const el = trackRef.current;
    if (!el) return;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: el.offsetTop + scrollable * targetProgress,
      behavior: "smooth",
    });
  };

  const handleOpenDoors = () => {
    onYesCelebrate();
    jumpToProgress(0.25);
  };

  useEffect(() => {
    if (jumpToRsvpSignal > 0) {
      jumpToProgress(1.0);
    }
  }, [jumpToRsvpSignal]);

  useEffect(() => {
    const update = () => {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const next = Math.min(1, Math.max(0, -rect.top / scrollable));
      rawProgress.set(next);

      if (next > 0.1 && !celebratedOpenRef.current) {
        celebratedOpenRef.current = true;
        onYesCelebrate();
      }

      if (next < 0.15) setActiveScene(0);
      else if (next < 0.39) setActiveScene(1);
      else if (next < 0.64) setActiveScene(2);
      else if (next < 0.85) setActiveScene(3);
      else setActiveScene(4);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [rawProgress, onYesCelebrate]);

  // --- BACKGROUND PHOTO CROSSFADES ---
  // Manu & Minu photo glows brightly on Scene 1 (Welcome) and softly behind Scene 4 (RSVP)
  const hostPhotoOpacity = useTransform(
    progress,
    [0, 0.15, 0.36, 0.44, 0.8, 0.88, 1],
    [0.85, 1, 1, 0.1, 0.1, 0.38, 0.38]
  );
  const hostPhotoScale = useTransform(progress, [0, 0.36, 1], [1.14, 1.02, 1.06]);

  // Bethlehem Home (Wood Nativity + Golden Hay + Snow-Flocked Indoor Tree) shines on Scenes 2 & 3!
  const bethlehemOpacity = useTransform(
    progress,
    [0.36, 0.45, 0.8, 0.88],
    [0, 0.92, 0.88, 0.25]
  );
  const bethlehemScale = useTransform(progress, [0.36, 0.88], [1.14, 1.02]);

  // --- SCENE 0: 3D WOODEN DOUBLE DOORS SWINGING OPEN (0.00 -> 0.19) ---
  const doorLeftRotY = useTransform(progress, [0.02, 0.19], [0, -108]);
  const doorRightRotY = useTransform(progress, [0.02, 0.19], [0, 108]);
  const doorsOpacity = useTransform(progress, [0.14, 0.2], [1, 0]);
  const doorCoverOpacity = useTransform(progress, [0, 0.09], [1, 0]);
  const knockerScale = useTransform(progress, [0, 0.05, 0.11], [1, 1.18, 0.2]);
  const knockerRotate = useTransform(progress, [0, 0.11], [0, 90]);
  const lightBeamOpacity = useTransform(progress, [0, 0.08, 0.18], [0.45, 1, 0]);

  // --- SCENE 1: MANU & MINU WELCOME HERO (0.15 -> 0.39) ---
  const s1Opacity = useTransform(progress, [0.14, 0.22, 0.34, 0.4], [0, 1, 1, 0]);
  const s1Y = useTransform(progress, [0.14, 0.22, 0.34, 0.4], [38, 0, 0, -48]);
  const s1Scale = useTransform(progress, [0.14, 0.22, 0.34, 0.4], [0.94, 1, 1, 0.93]);

  // --- SCENE 2: WARM CHRISTMAS MESSAGE & COUNTDOWN OVER BETHLEHEM HOME (0.39 -> 0.64) ---
  const s2Opacity = useTransform(progress, [0.37, 0.45, 0.58, 0.65], [0, 1, 1, 0]);
  const s2RotateX = useTransform(progress, [0.37, 0.46, 0.58, 0.65], [16, 0, 0, -12]);
  const s2Scale = useTransform(progress, [0.37, 0.46, 0.58, 0.65], [0.89, 1, 1, 0.92]);
  const s2Y = useTransform(progress, [0.37, 0.46, 0.58, 0.65], [48, 0, 0, -44]);

  // --- SCENE 3: PARTY TIMETABLE (0.64 -> 0.85) ---
  const s3Opacity = useTransform(progress, [0.62, 0.7, 0.8, 0.86], [0, 1, 1, 0]);
  const s3Y = useTransform(progress, [0.62, 0.7, 0.8, 0.86], [52, 0, 0, -44]);
  const s3Scale = useTransform(progress, [0.62, 0.7, 0.8, 0.86], [0.93, 1, 1, 0.94]);
  const timelineFill = useTransform(progress, [0.66, 0.82], [0, 1]);

  // --- SCENE 4: FINAL PINNED RSVP SCENE (0.85 -> 1.00 — PAGE STOPS HERE!) ---
  const s4Opacity = useTransform(progress, [0.83, 0.9, 1], [0, 1, 1]);
  const s4Y = useTransform(progress, [0.83, 0.91, 1], [48, 0, 0]);
  const s4Scale = useTransform(progress, [0.83, 0.91, 1], [0.94, 1, 1]);

  return (
    <section ref={trackRef} id="rsvp-stage" className="relative h-[510vh]">
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[#240409]">
        {/* === LAYER 0A: MANU & MINU PHOTO BACKGROUND === */}
        <motion.div
          style={{ opacity: hostPhotoOpacity }}
          className="pointer-events-none absolute inset-0"
        >
          <img
            src={assetPath("/images/manu-minu.jpg")}
            alt=""
            className="hidden h-full w-full scale-110 object-cover object-center opacity-50 blur-2xl md:block"
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.img
              src={assetPath("/images/manu-minu.jpg")}
              alt="Manu and Minu smiling beside their glowing Christmas tree"
              style={{ scale: hostPhotoScale }}
              className="h-full w-full object-cover object-[28%_16%] md:max-w-[540px] md:object-[center_18%] md:shadow-[0_0_120px_rgba(243,215,142,0.28)]"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-[#4c0814]/72 via-[#2a050b]/25 to-[#220308]/94" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#2e050c]/78 via-transparent to-[#0b3321]/70 md:from-[#3d0610]/90 md:via-transparent md:to-[#0c3522]/88" />
        </motion.div>

        {/* === LAYER 0B: BETHLEHEM HOME (WOOD NATIVITY, GOLDEN HAY & SNOW-FLOCKED TREE) === */}
        <motion.div
          style={{ opacity: bethlehemOpacity }}
          className="pointer-events-none absolute inset-0"
        >
          <motion.img
            src={assetPath("/images/bethlehem-home.jpg")}
            alt="Cozy wooden Christmas home with Nativity stable, golden hay, and snow-flocked indoor Christmas tree"
            style={{ scale: bethlehemScale }}
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#3b0610]/76 via-[#1e0408]/55 to-[#0b2c1d]/88" />
        </motion.div>

        {/* Permanent Gold & Holly Frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 z-10 rounded-[24px] border border-[#f3d78e]/40 sm:inset-5 sm:rounded-[30px]"
        />
        <HollyCorner className="pointer-events-none absolute top-11 left-1 z-15 h-16 w-16 opacity-90 sm:top-12 sm:left-3 sm:h-24 sm:w-24" />
        <HollyCorner className="pointer-events-none absolute top-11 right-1 z-15 h-16 w-16 -scale-x-100 opacity-90 sm:top-12 sm:right-3 sm:h-24 sm:w-24" />

        {/* === SCENE 1: MANU & MINU WELCOME HERO === */}
        <motion.div
          style={{
            opacity: s1Opacity,
            y: s1Y,
            scale: s1Scale,
            visibility: activeScene === 1 ? "visible" : "hidden",
          }}
          className={`absolute inset-0 z-20 flex flex-col items-center justify-between px-4 pt-22 pb-20 text-center sm:px-6 sm:pt-16 sm:pb-12 ${
            activeScene === 1 ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <div className="flex flex-col items-center">
            <ChristmasStarGraphic size="md" className="mb-1" />
            <p className="inline-flex items-center gap-2 rounded-full border border-[#f3d78e]/60 bg-[#6e0d1e]/85 px-4 py-1 text-[10px] font-bold tracking-[0.26em] text-[#fff2cc] uppercase shadow-lg backdrop-blur-md">
              <Sparkles className="h-3 w-3 text-[#f3d78e]" />
              {guestName ? `Welcome, ${guestName}` : "Welcome Into Our Home"}
              <Sparkles className="h-3 w-3 text-[#f3d78e]" />
            </p>
          </div>

          <div className="min-h-[110px] sm:min-h-[150px]" aria-hidden="true" />

          <div className="w-full max-w-xl rounded-[24px] border border-[#f3d78e]/50 bg-gradient-to-b from-[#4f0815]/84 via-[#380610]/90 to-[#0e3825]/92 px-5 py-4 shadow-[0_24px_60px_rgba(0,0,0,0.82)] backdrop-blur-md sm:px-8 sm:py-5">
            <p className="text-[11px] font-bold tracking-[0.24em] text-[#f3d78e] uppercase">
              Manu &amp; Minu Invite You To
            </p>
            <h1 className="font-serif-display mt-0.5 text-3xl leading-tight font-semibold text-[#fffaf2] drop-shadow-md sm:text-5xl">
              <span className="gold-shimmer">Merry Christmas Party</span>
            </h1>

            <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] font-semibold text-[#fff2cc] sm:text-xs">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-[#f3d78e]" />
                Fri, Dec 25 • 3 PM – 11 PM
              </span>
              <span className="text-[#f3d78e]">✦</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[#f3d78e]" />
                104 Corapeake Way, Apex, NC
              </span>
            </div>

            <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => jumpToProgress(0.51)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#f3d78e]/65 bg-[#134a31]/90 px-5 py-2 text-xs font-semibold tracking-wider text-[#fff2cc] uppercase transition hover:bg-[#196140]"
              >
                Read Wishes
                <ChevronDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => jumpToProgress(1.0)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-gradient-to-r from-[#c69638] via-[#fff0be] to-[#d6ad52] px-6 py-2 text-xs font-bold tracking-wider text-[#2e050c] uppercase shadow-lg transition hover:brightness-105 active:scale-95"
              >
                RSVP Now
              </button>
              <button
                type="button"
                onClick={downloadIcsFile}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-[#fffaf2] transition hover:bg-white/20"
              >
                <BellRing className="h-3.5 w-3.5 text-[#f3d78e]" />
                Save
              </button>
            </div>
          </div>
        </motion.div>

        {/* === SCENE 2: WARM CHRISTMAS MESSAGE & COUNTDOWN OVER BETHLEHEM HOME === */}
        <motion.div
          style={{
            opacity: s2Opacity,
            visibility: activeScene === 2 ? "visible" : "hidden",
          }}
          className={`perspective-1200 absolute inset-0 z-20 flex items-center justify-center px-4 pt-22 pb-20 sm:px-6 sm:pt-16 sm:pb-12 ${
            activeScene === 2 ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <motion.div
            style={{
              rotateX: s2RotateX,
              scale: s2Scale,
              y: s2Y,
              transformOrigin: "center bottom",
            }}
            className="paper-card relative w-full max-w-2xl overflow-hidden rounded-[26px] px-5 py-5 text-[#2d0a12] sm:rounded-[32px] sm:px-10 sm:py-8"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-2.5 rounded-[20px] border border-[#c69638]/45 sm:inset-3.5 sm:rounded-[24px]"
            />

            <div className="relative z-10 text-center">
              <ChristmasStarGraphic size="sm" className="mb-1" />
              <p className="text-[10px] font-bold tracking-[0.24em] text-[#134a31] uppercase">
                {EVENT_CONFIG.greetingHeading}
              </p>
              <h2 className="font-serif-display mt-1 text-2xl font-bold text-[#780f21] italic sm:text-4xl">
                {guestName ? `Dear ${guestName},` : "Dear Friends & Family,"}
              </h2>

              <div className="my-2.5 flex items-center justify-center gap-3">
                <span className="h-px w-14 bg-gradient-to-r from-transparent to-[#c69638]" />
                <span className="font-serif-display text-base text-[#134a31]">✦</span>
                <span className="h-px w-14 bg-gradient-to-l from-transparent to-[#c69638]" />
              </div>

              <div className="space-y-2.5 text-left sm:text-center">
                {EVENT_CONFIG.greetingParagraphs.map((p, idx) => (
                  <p
                    key={idx}
                    className="text-[13.5px] leading-relaxed text-[#3d111a] sm:text-[15.5px]"
                  >
                    {p}
                  </p>
                ))}
              </div>

              <div className="mt-3">
                <p className="text-[11px] font-semibold text-[#134a31]">
                  {EVENT_CONFIG.closingLine}
                </p>
                <p className="font-serif-display text-2xl font-bold text-[#780f21]">
                  {EVENT_CONFIG.hosts}
                </p>
              </div>

              <div className="mt-4 rounded-2xl border border-[#f3d78e]/55 bg-gradient-to-r from-[#780f21] via-[#590a17] to-[#134a31] px-3 py-3 text-[#fffaf2] shadow-lg sm:mt-5 sm:px-5 sm:py-4">
                <p className="mb-2 text-[9px] font-bold tracking-[0.24em] text-[#fff2cc] uppercase sm:text-[10px]">
                  {countdown?.passed
                    ? "It's Christmas Party Time!"
                    : "Counting Down to Dec 25 • 3:00 PM"}
                </p>
                <div className="grid grid-cols-4 gap-2 sm:gap-3">
                  {[
                    { label: "Days", value: countdown ? countdown.days : "--" },
                    { label: "Hours", value: countdown ? countdown.hours : "--" },
                    { label: "Mins", value: countdown ? countdown.minutes : "--" },
                    { label: "Secs", value: countdown ? countdown.seconds : "--" },
                  ].map((unit) => (
                    <div
                      key={unit.label}
                      className="rounded-xl border border-[#f3d78e]/35 bg-black/35 py-1.5 text-center sm:py-2"
                    >
                      <div className="font-serif-display text-xl font-bold text-[#fff2cc] sm:text-3xl">
                        {typeof unit.value === "number"
                          ? String(unit.value).padStart(2, "0")
                          : unit.value}
                      </div>
                      <div className="text-[8px] font-semibold tracking-[0.18em] text-[#f5d8dc] uppercase sm:text-[9px]">
                        {unit.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* === SCENE 3: PARTY TIMETABLE === */}
        <motion.div
          style={{
            opacity: s3Opacity,
            y: s3Y,
            scale: s3Scale,
            visibility: activeScene === 3 ? "visible" : "hidden",
          }}
          className={`absolute inset-0 z-20 flex flex-col items-center justify-center px-4 pt-22 pb-20 sm:px-6 sm:pt-16 sm:pb-12 ${
            activeScene === 3 ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <div className="mb-3 text-center sm:mb-4">
            <p className="text-[10px] font-bold tracking-[0.26em] text-[#f3d78e] uppercase sm:text-[11px]">
              ✦ Friday, Dec 25 • 3:00 PM – 11:00 PM ✦
            </p>
            <h2 className="font-serif-display mt-0.5 text-3xl font-semibold text-[#fffaf2] drop-shadow-md sm:text-5xl">
              Party Timetable
            </h2>
          </div>

          <div className="glass-green relative w-full max-w-2xl rounded-[24px] p-4 sm:rounded-[30px] sm:p-7">
            <div
              aria-hidden="true"
              className="absolute top-6 bottom-24 left-[23px] w-px bg-[#f3d78e]/25 sm:left-[35px]"
            />
            <motion.div
              style={{ scaleY: timelineFill }}
              aria-hidden="true"
              className="absolute top-6 bottom-24 left-[23px] w-[2px] origin-top bg-gradient-to-b from-[#fff2cc] via-[#f3d78e] to-[#c81d38] shadow-[0_0_12px_rgba(255,242,204,0.9)] sm:left-[35px]"
            />

            <div className="space-y-3 pl-7 sm:space-y-4 sm:pl-10">
              {EVENT_CONFIG.schedule.map((item) => (
                <div key={item.time} className="relative">
                  <span className="absolute top-1 -left-[25px] flex h-3.5 w-3.5 items-center justify-center rounded-full border border-[#fff2cc] bg-[#b31830] shadow-[0_0_10px_rgba(255,242,204,0.9)] sm:-left-[32px] sm:h-4 sm:w-4">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#fff2cc]" />
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold tracking-wider text-[#f3d78e] uppercase">
                      <Clock className="h-3 w-3" />
                      {item.time}
                    </span>
                    <span className="rounded-full bg-[#871124] px-2 py-0.5 text-[9px] font-bold tracking-wider text-[#fff2cc] uppercase">
                      {item.badge}
                    </span>
                  </div>
                  <h3 className="font-serif-display text-lg font-semibold text-[#fffaf2] sm:text-xl">
                    {item.title}
                  </h3>
                  <p className="text-[11.5px] leading-snug text-[#d7ede1] sm:text-xs">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#f3d78e]/25 pt-3.5">
              <div className="text-left">
                <p className="text-[10px] font-bold tracking-widest text-[#f3d78e] uppercase">
                  Location
                </p>
                <p className="text-xs font-semibold text-[#fffaf2]">
                  104 Corapeake Way, Apex, NC 27539
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <a
                  href={EVENT_CONFIG.venue.googleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-[#f3d78e]/55 bg-[#871124] px-3 py-1 text-[11px] font-semibold text-[#fffaf2] transition hover:bg-[#a6172d]"
                >
                  <MapPin className="h-3 w-3 text-[#f3d78e]" />
                  Google Maps
                </a>
                <a
                  href={EVENT_CONFIG.venue.appleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold text-[#fffaf2] transition hover:bg-white/20"
                >
                  Apple Maps
                  <ExternalLink className="h-3 w-3" />
                </a>
                <button
                  type="button"
                  onClick={downloadIcsFile}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-full bg-gradient-to-r from-[#c69638] via-[#fff0be] to-[#d6ad52] px-3 py-1 text-[11px] font-bold text-[#2b050b]"
                >
                  <BellRing className="h-3 w-3" />
                  Save + Reminder
                </button>
                <a
                  href={gcalUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hidden min-h-[34px] items-center gap-1 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold text-[#fffaf2] sm:inline-flex"
                >
                  Google Cal
                </a>
              </div>
            </div>
          </div>
        </motion.div>

        {/* === SCENE 4: FINAL PINNED RSVP SCENE (PAGE STOPS HERE!) === */}
        <motion.div
          style={{
            opacity: s4Opacity,
            y: s4Y,
            scale: s4Scale,
            visibility: activeScene === 4 ? "visible" : "hidden",
          }}
          className={`absolute inset-0 z-20 flex flex-col items-center justify-center px-3 pt-[96px] pb-20 sm:px-6 sm:pt-16 sm:pb-10 ${
            activeScene === 4 ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <div className="max-h-full w-full max-w-xl overflow-y-auto overscroll-contain rounded-[28px]">
            <RsvpForm
              defaultGuestName={guestName}
              onYesCelebrate={onYesCelebrate}
            />
            <div className="mt-2.5 flex items-center justify-center gap-4 text-[11px] text-[#f5d8dc]/85">
              <span>Hosted by Manu &amp; Minu • 104 Corapeake Way, Apex, NC</span>
              <Link
                href="/admin"
                className="inline-flex items-center gap-1 font-semibold text-[#f3d78e] underline decoration-[#f3d78e]/50 underline-offset-2 hover:text-white"
              >
                <Lock className="h-3 w-3" />
                Host Dashboard
              </Link>
            </div>
          </div>
        </motion.div>

        {/* === SCENE 0: 3D RUSTIC WOODEN BETHLEHEM CHRISTMAS DOUBLE DOORS === */}
        <motion.div
          style={{
            opacity: doorsOpacity,
            visibility: activeScene === 0 ? "visible" : "hidden",
          }}
          className="perspective-1200 pointer-events-none absolute inset-0 z-30 overflow-hidden"
        >
          {/* Radiant Bethlehem Golden Light Seam Glowing Between the Doors */}
          <motion.div
            style={{ opacity: lightBeamOpacity }}
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-1/2 z-10 w-10 -translate-x-1/2 bg-gradient-to-r from-transparent via-[#fff2b8] to-transparent blur-md"
          />

          {/* LEFT 3D SWINGING WOODEN DOOR */}
          <motion.div
            style={{
              rotateY: doorLeftRotY,
              transformOrigin: "left center",
              transformStyle: "preserve-3d",
            }}
            className="wood-door-left absolute inset-y-0 left-0 z-20 w-1/2 border-r-2 border-[#f3d78e]/70 shadow-[14px_0_45px_rgba(0,0,0,0.88)]"
          >
            {/* Carved Recessed Timber Panels */}
            <div className="absolute inset-x-4 top-24 bottom-24 grid grid-rows-2 gap-4 sm:inset-x-10 sm:top-28 sm:bottom-24">
              <div className="rounded-xl border-2 border-[#2a1106]/85 bg-black/15 shadow-[inset_0_2px_12px_rgba(0,0,0,0.6),0_1px_0_rgba(243,215,142,0.2)]" />
              <div className="rounded-xl border-2 border-[#2a1106]/85 bg-black/15 shadow-[inset_0_2px_12px_rgba(0,0,0,0.6),0_1px_0_rgba(243,215,142,0.2)]" />
            </div>
            {/* Festive Red & Gold Vertical Silk Accent */}
            <div className="absolute inset-y-0 right-1.5 w-2 bg-gradient-to-b from-[#7d0f21] via-[#b31830] to-[#134a31] opacity-90" />
            {/* Brass Door Handle */}
            <div className="absolute top-1/2 right-5 h-16 w-2.5 -translate-y-1/2 rounded-full border border-[#fff2cc]/70 bg-gradient-to-b from-[#fff2cc] via-[#d6ad52] to-[#875c18] shadow-lg sm:right-7" />
            <GoldenHayTrim />
          </motion.div>

          {/* RIGHT 3D SWINGING WOODEN DOOR */}
          <motion.div
            style={{
              rotateY: doorRightRotY,
              transformOrigin: "right center",
              transformStyle: "preserve-3d",
            }}
            className="wood-door-right absolute inset-y-0 right-0 z-20 w-1/2 border-l-2 border-[#f3d78e]/70 shadow-[-14px_0_45px_rgba(0,0,0,0.88)]"
          >
            <div className="absolute inset-x-4 top-24 bottom-24 grid grid-rows-2 gap-4 sm:inset-x-10 sm:top-28 sm:bottom-24">
              <div className="rounded-xl border-2 border-[#2a1106]/85 bg-black/15 shadow-[inset_0_2px_12px_rgba(0,0,0,0.6),0_1px_0_rgba(243,215,142,0.2)]" />
              <div className="rounded-xl border-2 border-[#2a1106]/85 bg-black/15 shadow-[inset_0_2px_12px_rgba(0,0,0,0.6),0_1px_0_rgba(243,215,142,0.2)]" />
            </div>
            <div className="absolute inset-y-0 left-1.5 w-2 bg-gradient-to-b from-[#7d0f21] via-[#b31830] to-[#134a31] opacity-90" />
            <div className="absolute top-1/2 left-5 h-16 w-2.5 -translate-y-1/2 rounded-full border border-[#fff2cc]/70 bg-gradient-to-b from-[#fff2cc] via-[#d6ad52] to-[#875c18] shadow-lg sm:left-7" />
            <GoldenHayTrim />
          </motion.div>

          {/* DOOR OVERLAY CONTENT: PINE WREATH + GOLDEN STAR KNOCKER + INVITE TEXT */}
          <motion.div
            style={{ opacity: doorCoverOpacity }}
            className="absolute inset-0 z-30 flex flex-col items-center justify-between px-5 pt-20 pb-22 text-center sm:pt-22 sm:pb-12"
          >
            <div className="max-w-md">
              <p className="inline-flex items-center gap-2 rounded-full border border-[#f3d78e]/60 bg-[#6e0d1e]/90 px-4 py-1 text-[10px] font-bold tracking-[0.26em] text-[#fff2cc] uppercase shadow-lg">
                <Sparkles className="h-3 w-3 text-[#f3d78e]" />
                Manu &amp; Minu&apos;s Home
                <Sparkles className="h-3 w-3 text-[#f3d78e]" />
              </p>
              <h2 className="font-serif-display mt-2.5 text-4xl leading-tight font-bold text-[#fffaf2] drop-shadow-[0_6px_22px_rgba(0,0,0,0.9)] sm:text-6xl">
                {guestName ? (
                  <>
                    For <span className="gold-shimmer italic">{guestName}</span>
                  </>
                ) : (
                  <span className="gold-shimmer">Merry Christmas</span>
                )}
              </h2>
              <p className="mt-1 text-xs font-semibold tracking-wider text-[#f8e7c2] drop-shadow-sm sm:text-sm">
                Friday, Dec 25 • 3:00 PM – 11:00 PM • 104 Corapeake Way
              </p>
            </div>

            {/* Center Pine Wreath + Golden Bethlehem Star Door Knocker */}
            <motion.button
              type="button"
              onClick={handleOpenDoors}
              style={{ scale: knockerScale, rotate: knockerRotate }}
              aria-label="Open wooden Christmas doors"
              className={`relative flex h-36 w-36 cursor-pointer items-center justify-center rounded-full transition hover:scale-105 active:scale-95 sm:h-44 sm:w-44 ${
                activeScene === 0 ? "pointer-events-auto" : "pointer-events-none"
              }`}
            >
              {/* Lush Pine Evergreen Wreath with Red Holly Berries & Gold Hay Ring */}
              <svg
                viewBox="0 0 180 180"
                fill="none"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full drop-shadow-[0_14px_28px_rgba(0,0,0,0.85)]"
              >
                <circle
                  cx="90"
                  cy="90"
                  r="74"
                  stroke="#0f422b"
                  strokeWidth="22"
                />
                <circle
                  cx="90"
                  cy="90"
                  r="74"
                  stroke="#18603f"
                  strokeWidth="14"
                  strokeDasharray="10 6"
                />
                <circle
                  cx="90"
                  cy="90"
                  r="74"
                  stroke="#e6c06d"
                  strokeOpacity="0.65"
                  strokeWidth="2"
                  strokeDasharray="6 14"
                />
                {/* Festive Crimson Berries & Gold Baubles around Wreath */}
                <circle cx="90" cy="16" r="6" fill="#c81d38" stroke="#fff2cc" strokeWidth="1" />
                <circle cx="142" cy="38" r="5" fill="#f3d78e" />
                <circle cx="164" cy="90" r="6" fill="#c81d38" stroke="#fff2cc" strokeWidth="1" />
                <circle cx="142" cy="142" r="5" fill="#f3d78e" />
                <circle cx="90" cy="164" r="6" fill="#c81d38" stroke="#fff2cc" strokeWidth="1" />
                <circle cx="38" cy="142" r="5" fill="#f3d78e" />
                <circle cx="16" cy="90" r="6" fill="#c81d38" stroke="#fff2cc" strokeWidth="1" />
                <circle cx="38" cy="38" r="5" fill="#f3d78e" />
              </svg>

              {/* Center Crimson & Gold Bethlehem Star Medallion */}
              <div className="door-knocker-seal relative z-10 flex h-24 w-24 flex-col items-center justify-center rounded-full border-2 border-[#fff2cc]/85 sm:h-28 sm:w-28">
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
                <span className="mt-0.5 text-[9px] font-extrabold tracking-[0.24em] text-[#fff4d2] uppercase">
                  Open Door
                </span>
              </div>
            </motion.button>

            <div
              className={`flex flex-col items-center gap-2.5 ${
                activeScene === 0 ? "pointer-events-auto" : "pointer-events-none"
              }`}
            >
              <button
                type="button"
                onClick={handleOpenDoors}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-gradient-to-r from-[#871124] via-[#b01831] to-[#134a31] px-7 py-2.5 text-xs font-bold tracking-[0.16em] text-[#fff2cc] uppercase shadow-[0_12px_30px_rgba(0,0,0,0.75)] ring-1 ring-[#f3d78e]/75 transition hover:brightness-110 active:scale-95"
              >
                Tap or Scroll to Open Doors
              </button>
            </div>
          </motion.div>
        </motion.div>

        {/* === DESKTOP RIGHT SCENE NAVIGATION RAIL === */}
        <nav
          aria-label="Invitation scenes"
          className="fixed top-1/2 right-4 z-35 hidden -translate-y-1/2 flex-col items-end gap-2.5 md:flex"
        >
          {SCENES.map((scene) => {
            const isActive = activeScene === scene.id;
            return (
              <button
                key={scene.id}
                type="button"
                onClick={() => jumpToProgress(scene.progress)}
                className="group flex items-center gap-2.5 py-0.5 text-right"
              >
                <span
                  className={`text-[10px] font-bold tracking-[0.2em] uppercase transition ${
                    isActive
                      ? "text-[#fff2cc] opacity-100"
                      : "text-[#f5d8dc]/70 opacity-0 group-hover:opacity-100"
                  }`}
                >
                  {scene.label}
                </span>
                <span
                  className={`block rounded-full transition-all ${
                    isActive
                      ? "h-3 w-3 bg-[#fff2cc] shadow-[0_0_12px_rgba(255,242,204,0.95)] ring-2 ring-[#134a31]"
                      : "h-2 w-2 bg-[#f3d78e]/45 group-hover:bg-[#fff2cc]"
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* === MOBILE TOP SCENE PILL BAR === */}
        {activeScene > 0 && (
          <nav
            aria-label="Invitation steps"
            className="fixed top-[54px] left-1/2 z-35 flex -translate-x-1/2 items-center gap-1 rounded-full border border-[#f3d78e]/40 bg-[#33060f]/88 p-1 shadow-lg backdrop-blur-md md:hidden"
          >
            {SCENES.slice(1).map((scene) => {
              const isActive = activeScene === scene.id;
              return (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => jumpToProgress(scene.progress)}
                  className={`rounded-full px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase transition ${
                    isActive
                      ? "bg-[#134a31] text-[#fff2cc] shadow-xs ring-1 ring-[#f3d78e]/65"
                      : "text-[#f5d8dc]/85"
                  }`}
                >
                  {scene.label}
                </button>
              );
            })}
          </nav>
        )}
      </div>
    </section>
  );
}
