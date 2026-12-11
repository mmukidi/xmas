"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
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
import { AppleShowcaseBento, SHOWCASE_ITEMS } from "./AppleShowcaseBento";
import { ChristmasStarGraphic } from "./ChristmasStarGraphic";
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
  { id: 1, label: "Welcome", progress: 0.21 },
  { id: 2, label: "Wishes", progress: 0.41 },
  { id: 3, label: "Highlights", progress: 0.61 },
  { id: 4, label: "Timetable", progress: 0.8 },
  { id: 5, label: "RSVP", progress: 1.0 },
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
 * 6-Scene Apple Liquid Glass Pinned Still-Page Christmas Experience:
 * - Scene 0: 3D Realistic Carved Walnut Double Doors with Red Velvet Bow & Bethlehem Star Knocker
 * - Scene 1: Full-Bleed Brightened Manu & Minu Hero + Translucent Apple Liquid Glass Welcome Card
 * - Scene 2: Crystal-Clear Translucent Liquid Glass Wishes & Countdown over Full-Bleed Bethlehem Home
 * - Scene 3: Interactive Apple Bento Showcase — Games, Dinner, Wine & Drinks, Red & Green Dress Code
 * - Scene 4: Translucent Emerald Liquid Glass Party Timetable & Practical Details over Candlelit Table
 * - Scene 5: Final Pinned RSVP Scene (Page Stops Cleanly Here!)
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
  const [selectedHighlight, setSelectedHighlight] = useState<string>("games");
  const [countdown, setCountdown] = useState<TimeRemaining | null>(null);
  const gcalUrl = buildGoogleCalendarUrl();

  const activeHighlightItem =
    SHOWCASE_ITEMS.find((item) => item.id === selectedHighlight) ??
    SHOWCASE_ITEMS[0];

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
    jumpToProgress(0.21);
  };

  const handleSkipDoors = () => {
    jumpToProgress(0.21);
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

      if (next > 0.09 && !celebratedOpenRef.current) {
        celebratedOpenRef.current = true;
        onYesCelebrate();
      }

      if (next < 0.13) setActiveScene(0);
      else if (next < 0.31) setActiveScene(1);
      else if (next < 0.51) setActiveScene(2);
      else if (next < 0.71) setActiveScene(3);
      else if (next < 0.89) setActiveScene(4);
      else setActiveScene(5);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [rawProgress, onYesCelebrate]);

  // --- FULL-BLEED CINEMATIC BACKGROUND CROSSFADES ---
  // Layer 0A: Manu & Minu bright full-bleed hero on Scene 1 and glowing softly on Scene 5 (RSVP)
  const hostPhotoOpacity = useTransform(
    progress,
    [0, 0.12, 0.29, 0.36, 0.84, 0.92, 1],
    [0.2, 1, 1, 0, 0, 0.48, 0.48]
  );
  const hostPhotoScale = useTransform(progress, [0, 0.3, 1], [1.1, 1.01, 1.05]);

  // Layer 0B: Bethlehem Home (wood Nativity & snow-flocked tree) behind doors & crystal clear on Scene 2
  const bethlehemOpacity = useTransform(
    progress,
    [0, 0.12, 0.31, 0.38, 0.49, 0.56],
    [0.85, 0, 0, 1, 1, 0]
  );
  const bethlehemScale = useTransform(progress, [0.3, 0.56], [1.1, 1.01]);

  // Layer 0C: Dynamic Apple Showcase Backdrop (live-crossfades to Games / Dinner / Wine & Drinks / Dress Code!)
  const showcaseBgOpacity = useTransform(
    progress,
    [0.5, 0.57, 0.69, 0.75],
    [0, 1, 1, 0]
  );

  // Layer 0D: Emerald Candlelit Holiday Table behind transparent Timetable (Scene 4)
  const tableBgOpacity = useTransform(
    progress,
    [0.7, 0.77, 0.87, 0.93],
    [0, 1, 1, 0.2]
  );
  const tableBgScale = useTransform(progress, [0.7, 0.93], [1.08, 1.01]);

  // --- SCENE 0: 3D REALISTIC CARVED WALNUT DOUBLE DOORS ---
  const doorLeftRotY = useTransform(progress, [0.015, 0.15], [0, -108]);
  const doorRightRotY = useTransform(progress, [0.015, 0.15], [0, 108]);
  const doorsOpacity = useTransform(progress, [0.11, 0.16], [1, 0]);
  const doorCoverOpacity = useTransform(progress, [0, 0.075], [1, 0]);
  const knockerScale = useTransform(progress, [0, 0.04, 0.09], [1, 1.18, 0.2]);
  const knockerRotate = useTransform(progress, [0, 0.09], [0, 90]);
  const lightBeamOpacity = useTransform(progress, [0, 0.06, 0.15], [0.45, 1, 0]);

  // --- SCENE 1: WELCOME HERO ---
  const s1Opacity = useTransform(progress, [0.11, 0.17, 0.28, 0.33], [0, 1, 1, 0]);
  const s1Y = useTransform(progress, [0.11, 0.17, 0.28, 0.33], [36, 0, 0, -40]);
  const s1Scale = useTransform(progress, [0.11, 0.17, 0.28, 0.33], [0.95, 1, 1, 0.94]);

  // --- SCENE 2: TRANSLUCENT WISHES & COUNTDOWN ---
  const s2Opacity = useTransform(progress, [0.3, 0.37, 0.48, 0.53], [0, 1, 1, 0]);
  const s2RotateX = useTransform(progress, [0.3, 0.37, 0.48, 0.53], [14, 0, 0, -10]);
  const s2Scale = useTransform(progress, [0.3, 0.37, 0.48, 0.53], [0.92, 1, 1, 0.94]);
  const s2Y = useTransform(progress, [0.3, 0.37, 0.48, 0.53], [42, 0, 0, -38]);

  // --- SCENE 3: APPLE BENTO SHOWCASE (GAMES, DINNER, DRINKS, RED & GREEN DRESS CODE) ---
  const s3Opacity = useTransform(progress, [0.5, 0.57, 0.68, 0.73], [0, 1, 1, 0]);
  const s3Y = useTransform(progress, [0.5, 0.57, 0.68, 0.73], [44, 0, 0, -38]);
  const s3Scale = useTransform(progress, [0.5, 0.57, 0.68, 0.73], [0.94, 1, 1, 0.95]);

  // --- SCENE 4: TRANSLUCENT TIMETABLE & PRACTICAL DETAILS ---
  const s4Opacity = useTransform(progress, [0.7, 0.76, 0.86, 0.91], [0, 1, 1, 0]);
  const s4Y = useTransform(progress, [0.7, 0.76, 0.86, 0.91], [44, 0, 0, -38]);
  const s4Scale = useTransform(progress, [0.7, 0.76, 0.86, 0.91], [0.94, 1, 1, 0.95]);
  const timelineFill = useTransform(progress, [0.74, 0.86], [0, 1]);

  // --- SCENE 5: FINAL PINNED RSVP SCENE (PAGE STOPS HERE!) ---
  const s5Opacity = useTransform(progress, [0.88, 0.94, 1], [0, 1, 1]);
  const s5Y = useTransform(progress, [0.88, 0.95, 1], [42, 0, 0]);
  const s5Scale = useTransform(progress, [0.88, 0.95, 1], [0.95, 1, 1]);

  return (
    <section ref={trackRef} id="rsvp-stage" className="relative h-[600vh]">
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[#1e0308]">
        {/* === LAYER 0A: FULL-BLEED BRIGHTENED MANU & MINU HERO === */}
        <motion.div
          style={{ opacity: hostPhotoOpacity }}
          className="pointer-events-none absolute inset-0 z-[1]"
        >
          <img
            src={assetPath("/images/manu-minu.jpg")}
            alt="Ambient golden-hour holiday backdrop behind Manu and Minu"
            aria-hidden="true"
            className="hidden h-full w-full scale-110 object-cover object-center opacity-55 blur-2xl md:block"
          />
          <div className="absolute inset-x-0 top-[106px] bottom-[68px] flex items-center justify-center md:inset-0">
            <motion.img
              src={assetPath("/images/manu-minu.jpg")}
              alt="Manu and Minu smiling warmly beside their lit Christmas tree"
              style={{ scale: hostPhotoScale }}
              className="h-full w-full object-cover object-[24%_10%] md:max-w-[560px] md:object-[center_16%] md:shadow-[0_0_130px_rgba(243,215,142,0.34)]"
            />
          </div>
          {/* Ultra-clean light golden-hour framing — Manu & Minu stay razor sharp & radiant */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#3b0610]/40 via-transparent to-[#1c0307]/82" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#32050d]/62 via-transparent to-[#0b3321]/58 md:from-[#3d0610]/82 md:via-transparent md:to-[#0c3522]/80" />
        </motion.div>

        {/* === LAYER 0B: FULL-BLEED BETHLEHEM HOME (CRYSTAL CLEAR BEHIND SCENE 2 GLASS!) === */}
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
          {/* Light translucent tint so the Nativity, wood & tree shine vividly through */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#2a050c]/42 via-[#180408]/22 to-[#09281a]/55" />
        </motion.div>

        {/* === LAYER 0C: LIVE-CROSSFADING APPLE SHOWCASE BACKDROP (SCENE 3) === */}
        <motion.div
          style={{ opacity: showcaseBgOpacity }}
          className="pointer-events-none absolute inset-0 z-[3]"
        >
          <AnimatePresence mode="sync">
            <motion.img
              key={activeHighlightItem.id}
              src={assetPath(activeHighlightItem.image)}
              alt=""
              aria-hidden="true"
              initial={{ opacity: 0, scale: 1.06 }}
              animate={{ opacity: 1, scale: 1.02 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 h-full w-full object-cover object-center brightness-90"
            />
          </AnimatePresence>
          <div className="absolute inset-0 bg-gradient-to-b from-[#1e0308]/58 via-[#190409]/40 to-[#082417]/68 backdrop-blur-[6px]" />
        </motion.div>

        {/* === LAYER 0D: FULL-BLEED EMERALD CANDLELIT TABLE (CRYSTAL CLEAR BEHIND SCENE 4!) === */}
        <motion.div
          style={{ opacity: tableBgOpacity }}
          className="pointer-events-none absolute inset-0 z-[4]"
        >
          <motion.img
            src={assetPath("/images/emerald-table.jpg")}
            alt="Candlelit emerald velvet Christmas banquet table with crystal glassware and glowing holiday tree"
            style={{ scale: tableBgScale }}
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#1d0409]/45 via-[#072115]/32 to-[#061d12]/62" />
        </motion.div>

        {/* Permanent Ornate Gold & Pine Holly Botanical Frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 z-[15] rounded-[24px] border border-white/25 sm:inset-5 sm:rounded-[30px]"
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
          {/* Desktop Top Star & Apple Glass Welcome Pill */}
          <div className="hidden flex-col items-center sm:flex">
            <ChristmasStarGraphic size="md" className="mb-1" />
            <p className="apple-glass-pill inline-flex items-center gap-2 rounded-full px-4 py-1 text-[11px] font-bold tracking-[0.22em] text-[#fff2cc] uppercase">
              <Sparkles className="h-3.5 w-3.5 text-[#f3d78e]" />
              {guestName ? `Welcome, ${guestName}` : "Welcome Into Our Home"}
              <Sparkles className="h-3.5 w-3.5 text-[#f3d78e]" />
            </p>
          </div>

          <div className="hidden min-h-[190px] sm:block" aria-hidden="true" />

          {/* Translucent Apple Liquid Glass Crimson-to-Emerald Hero Card */}
          <div className="apple-glass-red w-full max-w-xl rounded-[26px] px-4 py-3.5 sm:rounded-[30px] sm:px-8 sm:py-5">
            {guestName && (
              <p className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/30 px-3 py-0.5 text-[10px] font-bold tracking-[0.2em] text-[#fff2cc] uppercase sm:hidden">
                <Sparkles className="h-3 w-3 text-[#f3d78e]" />
                Welcome, {guestName}
              </p>
            )}
            <p className="text-[11px] font-bold tracking-[0.24em] text-[#f3d78e] uppercase sm:text-xs">
              Manu &amp; Minu Invite You To
            </p>
            <h1 className="font-serif-display mt-0.5 text-[28px] leading-tight font-bold tracking-[-0.015em] text-white drop-shadow-md sm:text-5xl">
              <span className="gold-shimmer">{EVENT_CONFIG.title}</span>
            </h1>

            <p className="mt-1 text-[13px] font-semibold text-white/95 sm:mt-1.5 sm:text-base">
              {EVENT_CONFIG.partyHighlight}
            </p>

            <div className="mt-1.5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 text-xs font-semibold text-[#fff2cc] sm:mt-2 sm:text-sm">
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

            <div className="mt-3 flex flex-wrap items-center justify-center gap-2 sm:mt-4">
              <button
                type="button"
                onClick={() => jumpToProgress(0.61)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/30 bg-[#134a31]/80 px-4 py-1.5 text-xs font-bold tracking-wider text-white uppercase backdrop-blur-md transition hover:bg-[#196140] sm:min-h-[42px] sm:px-5 sm:py-2"
              >
                Explore Party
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
                className="hidden min-h-[42px] items-center gap-1.5 rounded-full border border-white/30 bg-white/12 px-4 py-2 text-xs font-bold text-white backdrop-blur-md transition hover:bg-white/22 sm:inline-flex"
              >
                <BellRing className="h-3.5 w-3.5 text-[#f3d78e]" />
                Save
              </button>
            </div>
          </div>
        </motion.div>

        {/* === SCENE 2: CRYSTAL-CLEAR TRANSLUCENT LIQUID GLASS WISHES & COUNTDOWN === */}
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
            className="max-h-full w-full max-w-2xl overflow-y-auto overscroll-contain rounded-[30px]"
          >
            <TiltCard>
              <div className="apple-glass relative overflow-hidden rounded-[28px] px-5 py-6 text-white sm:rounded-[32px] sm:px-10 sm:py-8">
                {/* Specular Hairline Gold Inner Frame */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-2.5 rounded-[22px] border border-[#f3d78e]/30 sm:inset-3.5 sm:rounded-[25px]"
                />

                <div className="relative z-10 text-center">
                  <ChristmasStarGraphic size="sm" className="mb-1" />
                  <p className="text-xs font-extrabold tracking-[0.22em] text-[#f3d78e] uppercase">
                    {EVENT_CONFIG.greetingHeading}
                  </p>
                  <h2 className="font-serif-display mt-1 text-3xl font-bold text-white italic drop-shadow-sm sm:text-5xl">
                    {guestName ? `Dear ${guestName},` : "Dear Friends & Family,"}
                  </h2>

                  <div className="my-3 flex items-center justify-center gap-3">
                    <span className="h-px w-16 bg-gradient-to-r from-transparent to-[#f3d78e]" />
                    <span className="font-serif-display text-base text-[#fff2cc]">✦</span>
                    <span className="h-px w-16 bg-gradient-to-l from-transparent to-[#f3d78e]" />
                  </div>

                  {/* Crisp High-Contrast 16px Word-by-Word Reveal over Transparent Glass */}
                  <div className="space-y-3 text-left sm:text-center">
                    {EVENT_CONFIG.greetingParagraphs.map((paragraph, idx) => (
                      <WordRevealText
                        key={idx}
                        text={paragraph}
                        active={activeScene === 2}
                        delayBase={idx * 0.22}
                        className="text-[15.5px] leading-relaxed font-medium text-white/95 drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)] sm:text-[17px]"
                      />
                    ))}
                  </div>

                  <div className="mt-4">
                    <p className="text-xs font-semibold tracking-wider text-[#f3d78e] uppercase">
                      {EVENT_CONFIG.closingLine}
                    </p>
                    <p className="font-serif-display mt-0.5 text-3xl font-bold text-[#fff2cc]">
                      {EVENT_CONFIG.hosts}
                    </p>
                  </div>

                  {/* Translucent Apple Glass Live Countdown */}
                  <div className="mt-5 rounded-2xl border border-white/25 bg-black/32 px-3 py-3.5 backdrop-blur-xl sm:px-5 sm:py-4">
                    <p className="mb-2.5 text-[11px] font-bold tracking-[0.22em] text-[#fff2cc] uppercase">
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
                          className="rounded-xl border border-white/20 bg-white/10 py-2 text-center backdrop-blur-md"
                        >
                          <div className="font-serif-display text-2xl font-bold text-[#fff2cc] sm:text-3xl">
                            {typeof unit.value === "number"
                              ? String(unit.value).padStart(2, "0")
                              : unit.value}
                          </div>
                          <div className="text-[10px] font-bold tracking-[0.16em] text-white/80 uppercase">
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

        {/* === SCENE 3: APPLE BENTO SHOWCASE (GAMES, DINNER, WINE & DRINKS, RED & GREEN DRESS CODE) === */}
        <motion.div
          style={{
            opacity: s3Opacity,
            y: s3Y,
            scale: s3Scale,
            visibility: activeScene === 3 ? "visible" : "hidden",
          }}
          className={`absolute inset-0 z-20 flex flex-col items-center justify-center px-3 pt-[112px] pb-20 sm:px-6 sm:pt-20 sm:pb-10 md:pr-20 xl:pr-6 ${
            activeScene === 3 ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <div className="flex max-h-full w-full justify-center overflow-y-auto overscroll-contain py-1">
            <AppleShowcaseBento
              selectedId={selectedHighlight}
              onSelect={setSelectedHighlight}
            />
          </div>
        </motion.div>

        {/* === SCENE 4: TRANSLUCENT EMERALD LIQUID GLASS PARTY TIMETABLE & DETAILS === */}
        <motion.div
          style={{
            opacity: s4Opacity,
            y: s4Y,
            scale: s4Scale,
            visibility: activeScene === 4 ? "visible" : "hidden",
          }}
          className={`absolute inset-0 z-20 flex flex-col items-center justify-center px-3 pt-[112px] pb-20 sm:px-6 sm:pt-20 sm:pb-10 md:pr-20 xl:pr-6 ${
            activeScene === 4 ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <div className="max-h-full w-full max-w-3xl overflow-y-auto overscroll-contain rounded-[30px] py-1">
            <div className="mb-3 text-center">
              <p className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/35 px-3.5 py-0.5 text-[11px] font-bold tracking-[0.22em] text-[#f3d78e] uppercase backdrop-blur-xl">
                ✦ Friday, Dec 25 • 3:00 PM – 11:00 PM ✦
              </p>
              <h2 className="font-serif-display mt-1 text-3xl font-bold text-white drop-shadow-md sm:text-5xl">
                Timetable &amp; Party Info
              </h2>
            </div>

            <div className="apple-glass-green relative rounded-[28px] p-5 sm:rounded-[32px] sm:p-7">
              <div className="relative">
                <div
                  aria-hidden="true"
                  className="absolute top-2 bottom-2 left-[9px] w-px bg-white/25"
                />
                <motion.div
                  style={{ scaleY: timelineFill }}
                  aria-hidden="true"
                  className="absolute top-2 bottom-2 left-[9px] w-[2px] origin-top bg-gradient-to-b from-[#fff2cc] via-[#f3d78e] to-[#e02444] shadow-[0_0_12px_rgba(255,242,204,0.9)]"
                />

                <div className="space-y-3.5 pl-7 sm:space-y-4 sm:pl-9">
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
                        <span className="rounded-full border border-white/20 bg-[#871124]/85 px-2.5 py-0.5 text-[11px] font-bold tracking-wider text-[#fff2cc] uppercase">
                          {item.badge}
                        </span>
                      </div>
                      <h3 className="font-serif-display mt-0.5 text-xl font-bold text-white sm:text-2xl">
                        {item.title}
                      </h3>
                      <p className="mt-0.5 text-[15px] leading-snug text-white/92 sm:text-base">
                        {item.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Translucent Glass Practical Details Strip */}
              <div className="mt-4 grid gap-2 border-t border-white/20 pt-4 sm:grid-cols-2">
                {EVENT_CONFIG.practicalDetails.map((detail) => (
                  <div
                    key={detail.label}
                    className="rounded-xl border border-white/18 bg-black/28 px-3 py-1.5 text-left backdrop-blur-md"
                  >
                    <span className="text-[11px] font-extrabold tracking-wider text-[#f3d78e] uppercase">
                      {detail.label}:{" "}
                    </span>
                    <span className="text-sm font-medium text-white/95">
                      {detail.value}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/20 pt-4">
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
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/25 bg-[#871124]/90 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#a6172d]"
                  >
                    <MapPin className="h-3.5 w-3.5 text-[#f3d78e]" />
                    Google Maps
                  </a>
                  <a
                    href={EVENT_CONFIG.venue.appleMapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-white/30 bg-white/12 px-3.5 py-1.5 text-xs font-bold text-white backdrop-blur-md transition hover:bg-white/22"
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
                    className="hidden min-h-[38px] items-center gap-1 rounded-full border border-white/30 bg-white/12 px-3.5 py-1.5 text-xs font-bold text-white backdrop-blur-md sm:inline-flex"
                  >
                    Google Cal
                  </a>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* === SCENE 5: FINAL PINNED RSVP SCENE (PAGE STOPS HERE! NO PUBLIC ADMIN LINK!) === */}
        <motion.div
          style={{
            opacity: s5Opacity,
            y: s5Y,
            scale: s5Scale,
            visibility: activeScene === 5 ? "visible" : "hidden",
          }}
          className={`absolute inset-0 z-20 flex flex-col items-center justify-center px-3 pt-[112px] pb-20 sm:px-6 sm:pt-20 sm:pb-10 ${
            activeScene === 5 ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <div className="max-h-full w-full max-w-xl overflow-y-auto overscroll-contain rounded-[28px]">
            <RsvpForm
              defaultGuestName={guestName}
              onYesCelebrate={onYesCelebrate}
            />
            <div className="apple-glass-pill mt-3 flex flex-wrap items-center justify-center gap-3 rounded-full px-4 py-1.5 text-sm font-semibold text-white">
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
                      : "text-white/80 opacity-0 group-hover:opacity-100"
                  }`}
                >
                  {scene.label}
                </span>
                <span
                  className={`block rounded-full transition-all ${
                    isActive
                      ? "h-3.5 w-3.5 bg-[#fff2cc] shadow-[0_0_12px_rgba(255,242,204,0.95)] ring-2 ring-[#134a31]"
                      : "h-2.5 w-2.5 bg-white/55 group-hover:bg-[#fff2cc]"
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* === MOBILE SCENE PILL BAR (Translucent Apple Liquid Glass) === */}
        {activeScene > 0 && (
          <nav
            aria-label="Invitation steps"
            className="apple-glass-pill fixed top-[82px] left-1/2 z-35 flex max-w-[96vw] -translate-x-1/2 items-center gap-0.5 rounded-full p-1 md:hidden"
          >
            {SCENES.slice(1).map((scene) => {
              const isActive = activeScene === scene.id;
              return (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => jumpToProgress(scene.progress)}
                  className={`whitespace-nowrap rounded-full px-2 py-1 text-[10px] font-bold tracking-wide uppercase transition ${
                    isActive
                      ? "bg-[#134a31] text-[#fff2cc] ring-1 ring-[#f3d78e]/70"
                      : "text-white/90"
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
