"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import {
  BellRing,
  Calendar,
  ChevronDown,
  Clock,
  ExternalLink,
  MapPin,
  Sparkles,
} from "lucide-react";
import { EVENT_CONFIG } from "@/config/event";
import { assetPath } from "@/lib/assets";
import { buildGoogleCalendarUrl, downloadIcsFile } from "@/lib/calendar";
import { ChristmasStarGraphic } from "./ChristmasStarGraphic";
import { PolaroidStringStrip } from "./PolaroidStringStrip";
import { RealisticChristmasDoor } from "./RealisticChristmasDoor";
import { RsvpForm } from "./RsvpForm";
import { TiltCard } from "./TiltCard";
import { WordRevealText } from "./WordRevealText";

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
 * Pine Evergreen & Red Holly Botanical Corner with subtle golden manger straw accents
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
      {/* Golden manger straw wisps */}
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
 * 5-Scene Pinned "Page Stays Still" Luxury Bethlehem & Christmas Home Theater:
 * - Scene 0: 3D Realistic Carved Walnut Double Doors with Red Velvet Bow, Pine Wreath & Bethlehem Star Knocker
 * - Scene 1: Doors swing wide revealing full-bleed brightened Manu & Minu Hero + Golden Vignette + Fireworks
 * - Scene 2: 3D Perspective Parchment Letter + Family Polaroids + Practical Details + Countdown over Bethlehem Home
 * - Scene 3: Rich High-Contrast Emerald Glass Party Timetable (Kids Games, Family Games, Feast & Hangout) + Maps
 * - Scene 4: Blank-Start Veg/Non-Veg RSVP + Allergies + QR Party Ticket — Final Scene (Page Stops Cleanly Here!)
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
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      try {
        navigator.vibrate([22, 35, 22]);
      } catch {
        // Ignore unsupported vibration
      }
    }
    onYesCelebrate();
    jumpToProgress(0.25);
  };

  const handleSkipDoors = () => {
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
  // Manu & Minu full-bleed portrait shines brightly on Scene 1 and warmly behind Scene 4 (RSVP)
  const hostPhotoOpacity = useTransform(
    progress,
    [0, 0.14, 0.36, 0.44, 0.8, 0.88, 1],
    [0.2, 1, 1, 0.08, 0.08, 0.4, 0.4]
  );
  const hostPhotoScale = useTransform(progress, [0, 0.36, 1], [1.12, 1.02, 1.06]);

  // Bethlehem Home (Wood Nativity + Golden Hay + Snow-Flocked Indoor Tree) glows through the door seam
  // and shines in full cinematic richness on Scenes 2 & 3!
  const bethlehemOpacity = useTransform(
    progress,
    [0, 0.14, 0.36, 0.45, 0.8, 0.88],
    [0.85, 0, 0, 0.94, 0.9, 0.3]
  );
  const bethlehemScale = useTransform(progress, [0.36, 0.88], [1.14, 1.02]);

  // --- SCENE 0: 3D REALISTIC CARVED WALNUT DOUBLE DOORS (0.00 -> 0.19) ---
  const doorLeftRotY = useTransform(progress, [0.02, 0.19], [0, -108]);
  const doorRightRotY = useTransform(progress, [0.02, 0.19], [0, 108]);
  const doorsOpacity = useTransform(progress, [0.14, 0.2], [1, 0]);
  const doorCoverOpacity = useTransform(progress, [0, 0.09], [1, 0]);
  const knockerScale = useTransform(progress, [0, 0.05, 0.11], [1, 1.18, 0.2]);
  const knockerRotate = useTransform(progress, [0, 0.11], [0, 90]);
  const lightBeamOpacity = useTransform(progress, [0, 0.08, 0.18], [0.45, 1, 0]);

  // --- SCENE 1: FULL-BLEED MANU & MINU WELCOME HERO (0.15 -> 0.39) ---
  const s1Opacity = useTransform(progress, [0.14, 0.22, 0.34, 0.4], [0, 1, 1, 0]);
  const s1Y = useTransform(progress, [0.14, 0.22, 0.34, 0.4], [38, 0, 0, -48]);
  const s1Scale = useTransform(progress, [0.14, 0.22, 0.34, 0.4], [0.94, 1, 1, 0.93]);

  // --- SCENE 2: 3D PERSPECTIVE CHRISTMAS LETTER, POLAROIDS & DETAILS (0.39 -> 0.64) ---
  const s2Opacity = useTransform(progress, [0.37, 0.45, 0.58, 0.65], [0, 1, 1, 0]);
  const s2RotateX = useTransform(progress, [0.37, 0.46, 0.58, 0.65], [16, 0, 0, -12]);
  const s2Scale = useTransform(progress, [0.37, 0.46, 0.58, 0.65], [0.9, 1, 1, 0.93]);
  const s2Y = useTransform(progress, [0.37, 0.46, 0.58, 0.65], [46, 0, 0, -42]);

  // --- SCENE 3: PARTY TIMETABLE OVER BETHLEHEM HOME (0.64 -> 0.85) ---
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
        {/* === LAYER 0A: FULL-BLEED BRIGHTENED MANU & MINU HERO WITH GOLDEN-HOUR GLOW === */}
        <motion.div
          style={{ opacity: hostPhotoOpacity }}
          className="pointer-events-none absolute inset-0 z-[1]"
        >
          <img
            src={assetPath("/images/manu-minu.jpg")}
            alt="Ambient golden-hour holiday backdrop behind Manu and Minu"
            aria-hidden="true"
            className="hidden h-full w-full scale-110 object-cover object-center opacity-50 blur-2xl md:block"
          />
          <div className="absolute inset-x-0 top-[106px] bottom-[68px] flex items-center justify-center md:inset-0">
            <motion.img
              src={assetPath("/images/manu-minu.jpg")}
              alt="Manu and Minu smiling warmly beside their lit Christmas tree"
              style={{ scale: hostPhotoScale }}
              className="h-full w-full object-cover object-[24%_10%] md:max-w-[560px] md:object-[center_16%] md:shadow-[0_0_130px_rgba(243,215,142,0.34)]"
            />
          </div>
          {/* Soft golden-hour warm framing — keeps faces bright & crystal clear! */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#4c0814]/48 via-transparent to-[#220308]/92" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#32050d]/72 via-transparent to-[#0b3321]/68 md:from-[#3d0610]/88 md:via-transparent md:to-[#0c3522]/86" />
          <div className="absolute inset-0 bg-radial from-[#f3d78e]/10 via-transparent to-[#1d0308]/55" />
        </motion.div>

        {/* === LAYER 0B: FULL-BLEED BETHLEHEM HOME (WOOD NATIVITY, GOLDEN HAY & SNOW-FLOCKED TREE) === */}
        <motion.div
          style={{ opacity: bethlehemOpacity }}
          className="pointer-events-none absolute inset-0 z-[2]"
        >
          <motion.img
            src={assetPath("/images/bethlehem-home.jpg")}
            alt="Cozy wooden Christmas home with Nativity stable, golden hay, and snow-flocked indoor Christmas tree"
            style={{ scale: bethlehemScale }}
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#3b0610]/70 via-[#1e0408]/45 to-[#0b2c1d]/84" />
        </motion.div>

        {/* Permanent Ornate Gold & Pine Holly Botanical Frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 z-[15] rounded-[24px] border border-[#f3d78e]/45 sm:inset-5 sm:rounded-[30px]"
        />
        <HollyCorner className="pointer-events-none absolute top-11 left-1 z-[15] h-16 w-16 opacity-90 sm:top-12 sm:left-3 sm:h-24 sm:w-24" />
        <HollyCorner className="pointer-events-none absolute top-11 right-1 z-[15] h-16 w-16 -scale-x-100 opacity-90 sm:top-12 sm:right-3 sm:h-24 sm:w-24" />

        {/* === SCENE 1: FULL-BLEED MANU & MINU WELCOME HERO === */}
        <motion.div
          style={{
            opacity: s1Opacity,
            y: s1Y,
            scale: s1Scale,
            visibility: activeScene === 1 ? "visible" : "hidden",
          }}
          className={`absolute inset-0 z-20 flex flex-col items-center justify-end px-4 pt-[118px] pb-[78px] text-center sm:justify-between sm:px-6 sm:pt-18 sm:pb-10 ${
            activeScene === 1 ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          {/* Desktop Top Star & Welcome Pill (hidden on mobile so Manu & Minu's faces stay 100% unobstructed!) */}
          <div className="hidden flex-col items-center sm:flex">
            <ChristmasStarGraphic size="md" className="mb-1" />
            <p className="inline-flex items-center gap-2 rounded-full border border-[#f3d78e]/65 bg-[#6e0d1e]/88 px-4 py-1 text-[11px] font-bold tracking-[0.22em] text-[#fff2cc] uppercase shadow-lg backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-[#f3d78e]" />
              {guestName ? `Welcome, ${guestName}` : "Welcome Into Our Home"}
              <Sparkles className="h-3.5 w-3.5 text-[#f3d78e]" />
            </p>
          </div>

          {/* Open center viewing window so Manu & Minu's smiling faces shine unobstructed */}
          <div className="hidden min-h-[190px] sm:block" aria-hidden="true" />

          {/* Ornate Crimson-to-Emerald Luxury Hero Card */}
          <div className="w-full max-w-xl rounded-[24px] border border-[#f3d78e]/55 bg-gradient-to-b from-[#4f0815]/88 via-[#380610]/93 to-[#0e3825]/95 px-4 py-3.5 shadow-[0_26px_65px_rgba(0,0,0,0.85)] backdrop-blur-md sm:rounded-[26px] sm:px-8 sm:py-5">
            {guestName && (
              <p className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-[#f3d78e]/55 bg-[#6e0d1e]/90 px-3 py-0.5 text-[10px] font-bold tracking-[0.2em] text-[#fff2cc] uppercase sm:hidden">
                <Sparkles className="h-3 w-3 text-[#f3d78e]" />
                Welcome, {guestName}
              </p>
            )}
            <p className="text-[11px] font-bold tracking-[0.22em] text-[#f3d78e] uppercase sm:text-xs">
              Manu &amp; Minu Invite You To
            </p>
            <h1 className="font-serif-display mt-0.5 text-[28px] leading-tight font-bold text-[#fffaf2] drop-shadow-md sm:text-5xl">
              <span className="gold-shimmer">{EVENT_CONFIG.title}</span>
            </h1>

            <p className="mt-1 text-[13px] font-semibold text-[#fff2cc] sm:mt-1.5 sm:text-base">
              {EVENT_CONFIG.partyHighlight}
            </p>

            <div className="mt-1.5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 text-xs font-semibold text-[#f8e7c2] sm:mt-2 sm:text-sm">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-[#f3d78e]" />
                Fri, Dec 25 • 3–11 PM
              </span>
              <span className="text-[#f3d78e]">✦</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[#f3d78e]" />
                104 Corapeake Way, Apex, NC
              </span>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-2 sm:mt-3.5">
              <button
                type="button"
                onClick={() => jumpToProgress(0.51)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#f3d78e]/70 bg-[#134a31]/95 px-4 py-1.5 text-xs font-bold tracking-wider text-[#fff2cc] uppercase shadow-md transition hover:bg-[#196140] sm:min-h-[42px] sm:px-5 sm:py-2"
              >
                Read Wishes
                <ChevronDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => jumpToProgress(1.0)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-gradient-to-r from-[#c69638] via-[#fff0be] to-[#d6ad52] px-5 py-1.5 text-xs font-extrabold tracking-wider text-[#2e050c] uppercase shadow-lg transition hover:brightness-105 active:scale-95 sm:min-h-[42px] sm:px-6 sm:py-2"
              >
                RSVP by Dec 20
              </button>
              <button
                type="button"
                onClick={downloadIcsFile}
                className="hidden min-h-[42px] items-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-bold text-[#fffaf2] transition hover:bg-white/20 sm:inline-flex"
              >
                <BellRing className="h-3.5 w-3.5 text-[#f3d78e]" />
                Save
              </button>
            </div>
          </div>
        </motion.div>

        {/* === SCENE 2: 3D PERSPECTIVE CHRISTMAS LETTER, POLAROIDS, DETAILS & COUNTDOWN === */}
        <motion.div
          style={{
            opacity: s2Opacity,
            visibility: activeScene === 2 ? "visible" : "hidden",
          }}
          className={`perspective-1200 absolute inset-0 z-20 flex items-center justify-center px-3 pt-[112px] pb-20 sm:px-6 sm:pt-20 sm:pb-10 ${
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
            className="max-h-full w-full max-w-2xl overflow-y-auto overscroll-contain rounded-[28px]"
          >
            <TiltCard>
              <div className="paper-card relative overflow-hidden rounded-[26px] px-5 py-5 text-[#2d0a12] sm:rounded-[32px] sm:px-9 sm:py-7">
                {/* Ornate Inner Gold Letterpress Frame */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-2.5 rounded-[20px] border border-[#c69638]/50 sm:inset-3.5 sm:rounded-[24px]"
                />

                <div className="relative z-10 text-center">
                  <ChristmasStarGraphic size="sm" className="mb-1" />
                  <p className="text-xs font-extrabold tracking-[0.2em] text-[#134a31] uppercase">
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

                  {/* Word-by-Word Reveal Letter at Crisp 16px */}
                  <div className="space-y-2.5 text-left sm:text-center">
                    {EVENT_CONFIG.greetingParagraphs.map((paragraph, idx) => (
                      <WordRevealText
                        key={idx}
                        text={paragraph}
                        active={activeScene === 2}
                        delayBase={idx * 0.22}
                        className="text-[15.5px] leading-relaxed font-medium text-[#2d0c13] sm:text-base"
                      />
                    ))}
                  </div>

                  <div className="mt-3">
                    <p className="text-xs font-semibold text-[#134a31]">
                      {EVENT_CONFIG.closingLine}
                    </p>
                    <p className="font-serif-display text-2xl font-bold text-[#780f21]">
                      {EVENT_CONFIG.hosts}
                    </p>
                  </div>

                  {/* Family-Feel Polaroid Photo Strip on Fairy Lights */}
                  <div className="mt-3">
                    <PolaroidStringStrip />
                  </div>

                  {/* Practical Party Details Strip */}
                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    {EVENT_CONFIG.practicalDetails.map((detail) => (
                      <div
                        key={detail.label}
                        className="rounded-xl border border-[#d6ad52]/50 bg-white/90 px-3 py-1.5 text-left"
                      >
                        <span className="text-xs font-extrabold tracking-wider text-[#871124] uppercase">
                          {detail.label}:{" "}
                        </span>
                        <span className="text-sm font-semibold text-slate-900">
                          {detail.value}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Live Crimson-to-Pine Countdown */}
                  <div className="mt-4 rounded-2xl border border-[#f3d78e]/55 bg-gradient-to-r from-[#780f21] via-[#590a17] to-[#134a31] px-3 py-3 text-[#fffaf2] shadow-lg sm:px-5 sm:py-3.5">
                    <p className="mb-2 text-[11px] font-bold tracking-[0.22em] text-[#fff2cc] uppercase">
                      {countdown?.passed
                        ? "It's Christmas Party Time!"
                        : "Counting Down to Fri, Dec 25 • 3:00 PM"}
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
                          <div className="text-[10px] font-bold tracking-[0.16em] text-[#f5d8dc] uppercase">
                            {unit.label}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </TiltCard>
          </motion.div>
        </motion.div>

        {/* === SCENE 3: LUSH HIGH-CONTRAST EMERALD GLASS PARTY TIMETABLE === */}
        <motion.div
          style={{
            opacity: s3Opacity,
            y: s3Y,
            scale: s3Scale,
            visibility: activeScene === 3 ? "visible" : "hidden",
          }}
          className={`absolute inset-0 z-20 flex flex-col items-center justify-center px-3 pt-[112px] pb-20 sm:px-6 sm:pt-20 sm:pb-10 ${
            activeScene === 3 ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <div className="max-h-full w-full max-w-2xl overflow-y-auto overscroll-contain rounded-[28px]">
            <div className="mb-3 text-center">
              <p className="text-xs font-bold tracking-[0.24em] text-[#f3d78e] uppercase">
                ✦ Friday, Dec 25 • 3:00 PM – 11:00 PM ✦
              </p>
              <h2 className="font-serif-display mt-0.5 text-3xl font-bold text-[#fffaf2] drop-shadow-md sm:text-5xl">
                Party Timetable
              </h2>
            </div>

            <div className="glass-green relative rounded-[26px] border border-[#f3d78e]/55 bg-[#062214]/92 p-5 shadow-[0_28px_70px_rgba(0,0,0,0.86)] sm:rounded-[30px] sm:p-7">
              <div className="relative">
                <div
                  aria-hidden="true"
                  className="absolute top-2 bottom-2 left-[9px] w-px bg-[#f3d78e]/30"
                />
                <motion.div
                  style={{ scaleY: timelineFill }}
                  aria-hidden="true"
                  className="absolute top-2 bottom-2 left-[9px] w-[2px] origin-top bg-gradient-to-b from-[#fff2cc] via-[#f3d78e] to-[#c81d38] shadow-[0_0_12px_rgba(255,242,204,0.9)]"
                />

                <div className="space-y-4 pl-7 sm:pl-9">
                  {EVENT_CONFIG.schedule.map((item) => (
                    <div key={item.time} className="relative">
                      <span className="absolute top-1.5 -left-[25px] flex h-4 w-4 items-center justify-center rounded-full border border-[#fff2cc] bg-[#b31830] shadow-[0_0_10px_rgba(255,242,204,0.9)] sm:-left-[33px]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#fff2cc]" />
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 text-xs font-extrabold tracking-wider text-[#f3d78e] uppercase">
                          <Clock className="h-3.5 w-3.5" />
                          {item.time}
                        </span>
                        <span className="rounded-full bg-[#871124] px-2.5 py-0.5 text-[11px] font-bold tracking-wider text-[#fff2cc] uppercase">
                          {item.badge}
                        </span>
                      </div>
                      <h3 className="font-serif-display mt-0.5 text-xl font-bold text-white sm:text-2xl">
                        {item.title}
                      </h3>
                      <p className="mt-0.5 text-[15px] leading-snug text-[#eefaf3] sm:text-base">
                        {item.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#f3d78e]/30 pt-4">
                <div className="text-left">
                  <p className="text-xs font-bold tracking-widest text-[#f3d78e] uppercase">
                    Hosted Indoors At
                  </p>
                  <p className="text-base font-bold text-white">
                    104 Corapeake Way, Apex, NC 27539
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={EVENT_CONFIG.venue.googleMapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#f3d78e]/55 bg-[#871124] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#a6172d]"
                  >
                    <MapPin className="h-3.5 w-3.5 text-[#f3d78e]" />
                    Google Maps
                  </a>
                  <a
                    href={EVENT_CONFIG.venue.appleMapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-white/30 bg-white/10 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-white/20"
                  >
                    Apple Maps
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <button
                    type="button"
                    onClick={downloadIcsFile}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-gradient-to-r from-[#c69638] via-[#fff0be] to-[#d6ad52] px-3.5 py-1.5 text-xs font-extrabold text-[#2b050b]"
                  >
                    <BellRing className="h-3.5 w-3.5" />
                    Save + Reminder
                  </button>
                  <a
                    href={gcalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="hidden min-h-[38px] items-center gap-1 rounded-full border border-white/30 bg-white/10 px-3.5 py-1.5 text-xs font-bold text-white sm:inline-flex"
                  >
                    Google Cal
                  </a>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* === SCENE 4: FINAL PINNED RSVP SCENE (PAGE STOPS HERE! NO PUBLIC ADMIN LINK!) === */}
        <motion.div
          style={{
            opacity: s4Opacity,
            y: s4Y,
            scale: s4Scale,
            visibility: activeScene === 4 ? "visible" : "hidden",
          }}
          className={`absolute inset-0 z-20 flex flex-col items-center justify-center px-3 pt-[112px] pb-20 sm:px-6 sm:pt-20 sm:pb-10 ${
            activeScene === 4 ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <div className="max-h-full w-full max-w-xl overflow-y-auto overscroll-contain rounded-[28px]">
            <RsvpForm
              defaultGuestName={guestName}
              onYesCelebrate={onYesCelebrate}
            />
            <div className="mt-3 flex flex-wrap items-center justify-center gap-3 rounded-full bg-[#26040a]/80 px-4 py-1.5 text-sm font-semibold text-[#fff5e2] backdrop-blur-sm">
              <span>Hosted by Manu &amp; Minu • 104 Corapeake Way, Apex, NC</span>
              <button
                type="button"
                onClick={() => jumpToProgress(0)}
                className="text-[#f3d78e] underline decoration-[#f3d78e]/70 underline-offset-4 hover:text-white"
              >
                Replay Doors
              </button>
            </div>
          </div>
        </motion.div>

        {/* === SCENE 0: 3D REALISTIC CARVED WALNUT CHRISTMAS DOUBLE DOORS === */}
        <RealisticChristmasDoor
          guestName={guestName}
          active={activeScene === 0}
          doorLeftRotY={doorLeftRotY}
          doorRightRotY={doorRightRotY}
          doorsOpacity={doorsOpacity}
          doorCoverOpacity={doorCoverOpacity}
          knockerScale={knockerScale}
          knockerRotate={knockerRotate}
          lightBeamOpacity={lightBeamOpacity}
          onOpenDoors={handleOpenDoors}
          onSkip={handleSkipDoors}
        />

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
                  className={`text-xs font-bold tracking-wider uppercase transition ${
                    isActive
                      ? "text-[#fff2cc] opacity-100"
                      : "text-white/75 opacity-0 group-hover:opacity-100"
                  }`}
                >
                  {scene.label}
                </span>
                <span
                  className={`block rounded-full transition-all ${
                    isActive
                      ? "h-3.5 w-3.5 bg-[#fff2cc] shadow-[0_0_12px_rgba(255,242,204,0.95)] ring-2 ring-[#134a31]"
                      : "h-2.5 w-2.5 bg-[#f3d78e]/55 group-hover:bg-[#fff2cc]"
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* === MOBILE SCENE PILL BAR (Below sticky details pill) === */}
        {activeScene > 0 && (
          <nav
            aria-label="Invitation steps"
            className="fixed top-[84px] left-1/2 z-35 flex -translate-x-1/2 items-center gap-1 rounded-full border border-[#f3d78e]/45 bg-[#2d050c]/92 p-1 shadow-lg backdrop-blur-md md:hidden"
          >
            {SCENES.slice(1).map((scene) => {
              const isActive = activeScene === scene.id;
              return (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => jumpToProgress(scene.progress)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide uppercase transition ${
                    isActive
                      ? "bg-[#134a31] text-[#fff2cc] ring-1 ring-[#f3d78e]/70"
                      : "text-[#f8e4e8]"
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
