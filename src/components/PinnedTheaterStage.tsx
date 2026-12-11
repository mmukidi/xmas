"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import {
  Calendar,
  ChevronDown,
  ChevronsUp,
  Clock,
  Download,
  ExternalLink,
  MapPin,
  Shirt,
  Sparkles,
} from "lucide-react";
import { EVENT_CONFIG } from "@/config/event";
import { assetPath } from "@/lib/assets";
import { buildGoogleCalendarUrl, downloadIcsFile } from "@/lib/calendar";
import { ChristmasStarGraphic } from "./ChristmasStarGraphic";

interface PinnedTheaterStageProps {
  guestName?: string;
  onCelebrate: () => void;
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
  { id: 0, label: "Open", progress: 0 },
  { id: 1, label: "Starlight", progress: 0.29 },
  { id: 2, label: "Letter", progress: 0.51 },
  { id: 3, label: "Gala", progress: 0.72 },
  { id: 4, label: "Evening", progress: 0.94 },
];

const CRIMSON_SWATCHES = [
  { name: "Imperial Ruby", hex: "#8a1529", ring: "#f08a99" },
  { name: "Champagne Gold", hex: "#ddb665", ring: "#fff1cc" },
  { name: "Velvet Burgundy", hex: "#4a0915", ring: "#c7586b" },
  { name: "Starlight Ivory", hex: "#faf2e3", ring: "#ddb665" },
];

/**
 * Continuous "Page-Stays-Still" Pinned Cinematic Stage:
 * Keeps the main viewport pinned in place while scrolling smoothly transitions
 * across 5 rich Royal Crimson & Gold Christmas scenes with parting curtains,
 * glowing Bethlehem Christmas Star, live fireworks sky, 3D letterpress card,
 * sliding banquet cards, and fireside evening schedule.
 */
export function PinnedTheaterStage({
  guestName,
  onCelebrate,
}: PinnedTheaterStageProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const celebratedOpenRef = useRef(false);
  const rawProgress = useMotionValue(0);
  const progress = useSpring(rawProgress, {
    stiffness: 210,
    damping: 30,
    mass: 0.32,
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

  useEffect(() => {
    const update = () => {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const next = Math.min(1, Math.max(0, -rect.top / scrollable));
      rawProgress.set(next);

      if (next > 0.12 && !celebratedOpenRef.current) {
        celebratedOpenRef.current = true;
        onCelebrate();
      }

      if (next < 0.17) setActiveScene(0);
      else if (next < 0.41) setActiveScene(1);
      else if (next < 0.63) setActiveScene(2);
      else if (next < 0.83) setActiveScene(3);
      else setActiveScene(4);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [rawProgress, onCelebrate]);

  const jumpToProgress = (targetProgress: number) => {
    const el = trackRef.current;
    if (!el) return;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: el.offsetTop + scrollable * targetProgress,
      behavior: "smooth",
    });
  };

  const handleOpenSeal = () => {
    onCelebrate();
    jumpToProgress(0.29);
  };

  // --- BACKGROUND PHOTO CROSSFADES (all inside the pinned still frame!) ---
  const heroBgOpacity = useTransform(progress, [0.02, 0.16, 0.37, 0.45], [0.45, 1, 1, 0]);
  const heroBgScale = useTransform(progress, [0.02, 0.44], [1.18, 1.04]);
  const archClip = useTransform(
    progress,
    [0.04, 0.2],
    [
      "inset(8% 8% 8% 8% round 160px 160px 24px 24px)",
      "inset(0% 0% 0% 0% round 0px)",
    ]
  );

  const ornamentBgOpacity = useTransform(progress, [0.37, 0.45, 0.59, 0.66], [0, 0.55, 0.55, 0]);
  const ornamentBgScale = useTransform(progress, [0.37, 0.66], [1.12, 1.03]);

  const feastBgOpacity = useTransform(progress, [0.59, 0.66, 0.79, 0.86], [0, 0.92, 0.92, 0]);
  const feastBgScale = useTransform(progress, [0.59, 0.86], [1.14, 1.03]);

  const hearthBgOpacity = useTransform(progress, [0.79, 0.86, 1], [0, 0.92, 0.92]);
  const hearthBgScale = useTransform(progress, [0.79, 1], [1.12, 1.03]);

  // --- SCENE 0: ROYAL CRIMSON CURTAINS & STAR SEAL (0 -> 0.20) ---
  const coverOpacity = useTransform(progress, [0, 0.11], [1, 0]);
  const coverY = useTransform(progress, [0, 0.12], [0, -28]);
  const sealRotate = useTransform(progress, [0, 0.13], [0, 120]);
  const sealScale = useTransform(progress, [0, 0.06, 0.13], [1, 1.22, 0.25]);
  const sealOpacity = useTransform(progress, [0, 0.07, 0.13], [1, 1, 0]);
  const ribbonOpacity = useTransform(progress, [0.02, 0.11], [0.95, 0]);

  const leftCurtainX = useTransform(progress, [0.04, 0.22], ["0%", "-108%"]);
  const rightCurtainX = useTransform(progress, [0.04, 0.22], ["0%", "108%"]);
  const leftOrnX = useTransform(progress, [0.03, 0.24], [0, -140]);
  const leftOrnY = useTransform(progress, [0.03, 0.24], [0, -150]);
  const leftOrnRot = useTransform(progress, [0.03, 0.24], [0, -24]);
  const rightOrnX = useTransform(progress, [0.03, 0.24], [0, 140]);
  const rightOrnY = useTransform(progress, [0.03, 0.24], [0, -150]);
  const rightOrnRot = useTransform(progress, [0.03, 0.24], [0, 24]);

  // --- SCENE 1: CHRISTMAS STAR & HERO MASTHEAD (0.17 -> 0.41) ---
  const s1Opacity = useTransform(progress, [0.16, 0.24, 0.36, 0.42], [0, 1, 1, 0]);
  const s1Y = useTransform(progress, [0.16, 0.24, 0.36, 0.42], [44, 0, 0, -48]);
  const s1Scale = useTransform(progress, [0.16, 0.24, 0.36, 0.42], [0.92, 1, 1, 0.94]);

  // --- SCENE 2: 3D ROYAL LETTERPRESS CARD (0.41 -> 0.63) ---
  const s2Opacity = useTransform(progress, [0.39, 0.46, 0.58, 0.64], [0, 1, 1, 0]);
  const s2RotateX = useTransform(progress, [0.39, 0.48, 0.58, 0.64], [18, 0, 0, -12]);
  const s2Scale = useTransform(progress, [0.39, 0.48, 0.58, 0.64], [0.88, 1, 1, 0.92]);
  const s2Y = useTransform(progress, [0.39, 0.48, 0.58, 0.64], [54, 0, 0, -46]);

  // --- SCENE 3: ROYAL CRIMSON GALA — WHEN, WHERE & PALETTE (0.63 -> 0.83) ---
  const s3Opacity = useTransform(progress, [0.61, 0.68, 0.78, 0.84], [0, 1, 1, 0]);
  const s3LeftX = useTransform(progress, [0.61, 0.7, 0.78, 0.84], [-60, 0, 0, -45]);
  const s3RightX = useTransform(progress, [0.61, 0.7, 0.78, 0.84], [60, 0, 0, 45]);
  const s3HeadY = useTransform(progress, [0.61, 0.69], [28, 0]);

  // --- SCENE 4: FIRESIDE ORDER OF THE EVENING (0.83 -> 1.00) ---
  const s4Opacity = useTransform(progress, [0.81, 0.88, 1], [0, 1, 1]);
  const s4Y = useTransform(progress, [0.81, 0.89], [52, 0]);
  const s4Scale = useTransform(progress, [0.81, 0.89], [0.94, 1]);
  const timelineFill = useTransform(progress, [0.84, 0.98], [0, 1]);

  return (
    <section ref={trackRef} className="relative h-[540vh]">
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[#130205]">
        {/* === LAYER 0: CROSSFADING FULL-BLEED PHOTOGRAPHIC BACKDROPS === */}
        <motion.div
          style={{ opacity: heroBgOpacity, clipPath: archClip }}
          className="pointer-events-none absolute inset-0"
        >
          <motion.img
            src={assetPath("/images/hero-crimson.jpg")}
            alt="Snowy European winter chateau glowing under a golden Christmas Star and fireworks"
            style={{ scale: heroBgScale }}
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#1a0308]/70 via-[#22050c]/30 to-[#140206]/90" />
        </motion.div>

        <motion.div
          style={{ opacity: ornamentBgOpacity }}
          className="pointer-events-none absolute inset-0"
        >
          <motion.img
            src={assetPath("/images/ornament-detail.jpg")}
            alt="Antique champagne gold and royal burgundy glass ornaments"
            style={{ scale: ornamentBgScale }}
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#1a0308]/88 via-[#26060d]/72 to-[#140206]/94" />
        </motion.div>

        <motion.div
          style={{ opacity: feastBgOpacity }}
          className="pointer-events-none absolute inset-0"
        >
          <motion.img
            src={assetPath("/images/feast-crimson.jpg")}
            alt="Candlelit Royal Crimson velvet Christmas Eve banquet table"
            style={{ scale: feastBgScale }}
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#1a0308]/78 via-[#24050c]/52 to-[#140206]/92" />
        </motion.div>

        <motion.div
          style={{ opacity: hearthBgOpacity }}
          className="pointer-events-none absolute inset-0"
        >
          <motion.img
            src={assetPath("/images/fireplace-crimson.jpg")}
            alt="Royal crimson velvet fireplace lounge with glowing fire and Christmas tree"
            style={{ scale: hearthBgScale }}
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#1a0308]/76 via-[#24050c]/55 to-[#130205]/94" />
        </motion.div>

        {/* Permanent Gilded Royal Frame Around Still Stage */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 z-10 rounded-[24px] border border-[#ebd197]/28 sm:inset-6 sm:rounded-[30px]"
        />

        {/* === SCENE 1: CHRISTMAS STAR & GRAND HERO REVEAL === */}
        <motion.div
          style={{
            opacity: s1Opacity,
            y: s1Y,
            scale: s1Scale,
            visibility: activeScene === 1 ? "visible" : "hidden",
          }}
          className={`absolute inset-0 z-15 flex flex-col items-center justify-center px-5 pt-14 pb-20 text-center sm:pb-14 ${
            activeScene === 1 ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <ChristmasStarGraphic size="lg" className="mb-2" />

          <p className="mb-2.5 inline-flex items-center gap-2 rounded-full border border-[#ebd197]/55 bg-[#2a060e]/80 px-4 py-1 text-[10px] font-semibold tracking-[0.28em] text-[#faecc8] uppercase backdrop-blur-md sm:text-[11px]">
            <Sparkles className="h-3 w-3 text-[#ebd197]" />
            {guestName ? `Curated For ${guestName}` : "Christmas Eve • 2026"}
            <Sparkles className="h-3 w-3 text-[#ebd197]" />
          </p>

          <h1 className="font-serif-display max-w-3xl text-4xl leading-[1.03] font-medium tracking-tight text-[#fffaf2] drop-shadow-[0_10px_32px_rgba(0,0,0,0.9)] sm:text-7xl">
            {EVENT_CONFIG.title}
          </h1>

          <p className="mt-3 max-w-lg font-serif-display text-lg text-[#faecc8] italic drop-shadow-[0_4px_16px_rgba(0,0,0,0.85)] sm:text-2xl">
            {EVENT_CONFIG.subtitle}
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-2xl border border-[#ebd197]/40 bg-[#26050c]/75 px-5 py-2.5 text-[10px] font-semibold tracking-[0.2em] text-[#faecc8] uppercase backdrop-blur-md sm:rounded-full sm:px-6 sm:text-[11px]">
            <span>{EVENT_CONFIG.dateDisplay}</span>
            <span className="text-[#ebd197]">✦</span>
            <span>{EVENT_CONFIG.venue.name}</span>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => jumpToProgress(0.51)}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#ebd197]/65 bg-[#380812]/80 px-6 py-2.5 text-xs font-semibold tracking-[0.16em] text-[#faecc8] uppercase backdrop-blur-md transition hover:bg-[#520c1a]"
            >
              Read Letter
              <ChevronDown className="h-4 w-4" />
            </button>
            <a
              href="#rsvp"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-gradient-to-r from-[#c7953e] via-[#f8e4a8] to-[#cfa049] px-7 py-2.5 text-xs font-bold tracking-[0.16em] text-[#22040a] uppercase shadow-[0_14px_34px_-8px_rgba(235,209,151,0.7)] transition hover:brightness-105 active:scale-[0.98]"
            >
              RSVP Now
            </a>
          </div>
        </motion.div>

        {/* === SCENE 2: 3D ROYAL LETTERPRESS GREETING CARD & COUNTDOWN === */}
        <motion.div
          style={{
            opacity: s2Opacity,
            visibility: activeScene === 2 ? "visible" : "hidden",
          }}
          className={`perspective-1200 absolute inset-0 z-15 flex items-center justify-center px-4 pt-14 pb-20 sm:px-6 sm:pb-12 ${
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
            className="paper-card relative w-full max-w-2xl overflow-hidden rounded-[26px] px-5 py-6 text-[#2c0911] sm:rounded-[32px] sm:px-11 sm:py-9"
          >
            {/* Subtle Gold Corner Lines */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-2.5 rounded-[20px] border border-[#c99d4a]/45 sm:inset-3.5 sm:rounded-[24px]"
            />

            <div className="relative z-10 text-center">
              <ChristmasStarGraphic size="sm" className="mb-1.5" />
              <p className="text-[10px] font-bold tracking-[0.26em] text-[#8a1529] uppercase">
                {EVENT_CONFIG.greetingHeading}
              </p>
              <h2 className="font-serif-display mt-1.5 text-2xl font-semibold text-[#3d0814] italic sm:text-4xl">
                {guestName ? `Dear ${guestName},` : "Dear Friends & Family,"}
              </h2>

              <div className="my-3 flex items-center justify-center gap-3">
                <span className="h-px w-14 bg-gradient-to-r from-transparent to-[#c79844]" />
                <span className="font-serif-display text-base text-[#9c192f]">✦</span>
                <span className="h-px w-14 bg-gradient-to-l from-transparent to-[#c79844]" />
              </div>

              <div className="space-y-2.5 text-left sm:text-center">
                {EVENT_CONFIG.greetingParagraphs.map((p, idx) => (
                  <p
                    key={idx}
                    className="text-[13.5px] leading-relaxed text-[#42141e] sm:text-[15.5px]"
                  >
                    {p}
                  </p>
                ))}
              </div>

              <div className="mt-3.5">
                <p className="text-[11px] text-[#783945]">
                  {EVENT_CONFIG.closingLine}
                </p>
                <p className="font-serif-display text-2xl font-semibold text-[#5a0d1c]">
                  {EVENT_CONFIG.hosts}
                </p>
              </div>

              {/* Royal Crimson Countdown Strip */}
              <div className="mt-4 rounded-2xl border border-[#d6b267]/55 bg-gradient-to-r from-[#400813] via-[#620e1e] to-[#400813] px-3 py-3.5 text-[#fffaf2] shadow-lg sm:mt-5 sm:px-5 sm:py-4">
                <p className="mb-2 text-[9px] font-semibold tracking-[0.26em] text-[#faecc8] uppercase sm:text-[10px]">
                  {countdown?.passed
                    ? "The Celebration Has Begun"
                    : "Counting Down to Christmas Eve"}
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
                      className="rounded-xl border border-[#ebd197]/30 bg-[#26040b]/70 py-1.5 text-center sm:py-2"
                    >
                      <div className="font-serif-display text-xl font-semibold text-[#fff0c4] sm:text-3xl">
                        {typeof unit.value === "number"
                          ? String(unit.value).padStart(2, "0")
                          : unit.value}
                      </div>
                      <div className="text-[8px] font-semibold tracking-[0.18em] text-[#f2cbd2] uppercase sm:text-[9px]">
                        {unit.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* === SCENE 3: ROYAL CRIMSON GALA — WHEN, WHERE & ATTIRE === */}
        <motion.div
          style={{
            opacity: s3Opacity,
            visibility: activeScene === 3 ? "visible" : "hidden",
          }}
          className={`absolute inset-0 z-15 flex flex-col items-center justify-center px-4 pt-14 pb-20 sm:px-6 sm:pb-12 ${
            activeScene === 3 ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <motion.div
            style={{ y: s3HeadY }}
            className="mb-4 text-center sm:mb-7"
          >
            <p className="text-[10px] font-semibold tracking-[0.28em] text-[#faecc8] uppercase sm:text-[11px]">
              ✦ The Celebration ✦
            </p>
            <h2 className="font-serif-display mt-1 text-3xl font-medium text-[#fffaf2] drop-shadow-[0_6px_22px_rgba(0,0,0,0.85)] sm:text-5xl">
              Candlelit Crimson Gala
            </h2>
          </motion.div>

          <div className="grid w-full max-w-4xl gap-3.5 sm:grid-cols-2 sm:gap-5">
            {/* Left Sliding Card: When & Where */}
            <motion.div
              style={{ x: s3LeftX }}
              className="glass-crimson flex flex-col justify-between rounded-[22px] p-4 sm:rounded-[26px] sm:p-6"
            >
              <div className="space-y-3">
                <div>
                  <div className="flex items-center gap-2 text-[#ebd197]">
                    <Calendar className="h-4 w-4" />
                    <span className="text-[10px] font-semibold tracking-[0.22em] uppercase">
                      Date &amp; Time
                    </span>
                  </div>
                  <p className="font-serif-display mt-1 text-xl font-semibold text-[#fffaf2] sm:text-2xl">
                    {EVENT_CONFIG.dateDisplay}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#f2d6db]">
                    <Clock className="h-3.5 w-3.5 text-[#ebd197]" />
                    {EVENT_CONFIG.timeDisplay}
                  </p>
                </div>

                <div className="border-t border-[#ebd197]/20 pt-3">
                  <div className="flex items-center gap-2 text-[#ebd197]">
                    <MapPin className="h-4 w-4" />
                    <span className="text-[10px] font-semibold tracking-[0.22em] uppercase">
                      Venue
                    </span>
                  </div>
                  <p className="font-serif-display mt-1 text-xl font-semibold text-[#fffaf2] sm:text-2xl">
                    {EVENT_CONFIG.venue.name}
                  </p>
                  <p className="text-xs text-[#f2d6db]">
                    {EVENT_CONFIG.venue.addressLine1}, {EVENT_CONFIG.venue.addressLine2}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 border-t border-[#ebd197]/20 pt-3.5">
                <button
                  type="button"
                  onClick={downloadIcsFile}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#ebd197]/60 bg-[#d6b267]/20 px-3 py-1 text-[11px] font-semibold text-[#faecc8] transition hover:bg-[#d6b267]/35"
                >
                  <Download className="h-3.5 w-3.5" />
                  Save .ics
                </button>
                <a
                  href={gcalUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-white/20 bg-white/8 px-3 py-1 text-[11px] font-semibold text-[#fffaf2] transition hover:bg-white/15"
                >
                  Google Cal
                  <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href={EVENT_CONFIG.venue.googleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-white/20 bg-white/8 px-3 py-1 text-[11px] font-semibold text-[#fffaf2] transition hover:bg-white/15"
                >
                  Maps
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </motion.div>

            {/* Right Sliding Card: Dress Code & Crimson Palette */}
            <motion.div
              style={{ x: s3RightX }}
              className="glass-crimson flex flex-col justify-between rounded-[22px] p-4 sm:rounded-[26px] sm:p-6"
            >
              <div>
                <div className="flex items-center gap-2 text-[#ebd197]">
                  <Shirt className="h-4 w-4" />
                  <span className="text-[10px] font-semibold tracking-[0.22em] uppercase">
                    Dress Code &amp; Palette
                  </span>
                </div>
                <p className="font-serif-display mt-1 text-xl font-semibold text-[#fffaf2] sm:text-2xl">
                  {EVENT_CONFIG.dressCode.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#f2d6db] sm:text-sm">
                  {EVENT_CONFIG.dressCode.description}
                </p>

                <div className="mt-4 grid grid-cols-4 gap-2">
                  {CRIMSON_SWATCHES.map((s) => (
                    <div
                      key={s.name}
                      className="flex flex-col items-center gap-1.5 rounded-xl border border-white/10 bg-black/25 px-1.5 py-2.5 text-center"
                    >
                      <span
                        style={{
                          backgroundColor: s.hex,
                          boxShadow: `0 0 0 2px ${s.ring}`,
                        }}
                        className="h-7 w-7 rounded-full sm:h-8 sm:w-8"
                      />
                      <span className="text-[9px] leading-tight font-medium text-[#faecc8] sm:text-[10px]">
                        {s.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <p className="mt-4 border-t border-[#ebd197]/20 pt-3 text-[11px] leading-relaxed text-[#ebd2d7]">
                {EVENT_CONFIG.venue.notes}
              </p>
            </motion.div>
          </div>
        </motion.div>

        {/* === SCENE 4: FIRESIDE ORDER OF THE EVENING === */}
        <motion.div
          style={{
            opacity: s4Opacity,
            y: s4Y,
            scale: s4Scale,
            visibility: activeScene === 4 ? "visible" : "hidden",
          }}
          className={`absolute inset-0 z-15 flex flex-col items-center justify-center px-4 pt-14 pb-20 sm:px-6 sm:pb-12 ${
            activeScene === 4 ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <div className="mb-4 text-center sm:mb-6">
            <p className="text-[10px] font-semibold tracking-[0.28em] text-[#faecc8] uppercase sm:text-[11px]">
              ✦ Order of the Evening ✦
            </p>
            <h2 className="font-serif-display mt-1 text-3xl font-medium text-[#fffaf2] drop-shadow-[0_6px_22px_rgba(0,0,0,0.85)] sm:text-5xl">
              Festive Highlights
            </h2>
          </div>

          <div className="glass-crimson relative w-full max-w-2xl rounded-[24px] p-5 sm:rounded-[30px] sm:p-8">
            {/* Scroll-Illuminated Golden Starlight Spine */}
            <div
              aria-hidden="true"
              className="absolute top-7 bottom-20 left-[27px] w-px bg-[#ebd197]/20 sm:left-[39px]"
            />
            <motion.div
              style={{ scaleY: timelineFill }}
              aria-hidden="true"
              className="absolute top-7 bottom-20 left-[27px] w-[2px] origin-top bg-gradient-to-b from-[#fff3ce] via-[#ebd197] to-[#b88c38] shadow-[0_0_12px_rgba(250,236,200,0.9)] sm:left-[39px]"
            />

            <div className="space-y-4 pl-7 sm:space-y-5 sm:pl-10">
              {EVENT_CONFIG.schedule.map((item) => (
                <div key={item.time} className="relative">
                  <span className="absolute top-1.5 -left-[27px] flex h-3.5 w-3.5 items-center justify-center rounded-full border border-[#fff2c8] bg-[#9c192f] shadow-[0_0_12px_rgba(250,236,200,0.85)] sm:-left-[34px] sm:h-4 sm:w-4">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#fff5d6]" />
                  </span>
                  <div className="flex flex-col sm:flex-row sm:items-baseline sm:gap-4">
                    <span className="w-20 shrink-0 text-[10px] font-bold tracking-[0.16em] text-[#faecc8] uppercase sm:text-[11px]">
                      {item.time}
                    </span>
                    <div>
                      <h3 className="font-serif-display text-lg font-semibold text-[#fffaf2] sm:text-xl">
                        {item.title}
                      </h3>
                      <p className="text-[11.5px] leading-snug text-[#f0d5da] sm:text-xs">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 flex justify-center border-t border-[#ebd197]/20 pt-4">
              <a
                href="#rsvp"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-gradient-to-r from-[#c7953e] via-[#f8e4a8] to-[#cfa049] px-7 py-2.5 text-xs font-bold tracking-[0.18em] text-[#22040a] uppercase shadow-[0_14px_34px_-8px_rgba(235,209,151,0.65)] transition hover:brightness-105"
              >
                Continue to RSVP
                <ChevronDown className="h-4 w-4" />
              </a>
            </div>
          </div>
        </motion.div>

        {/* === LAYER 2: TWIN ROYAL CRIMSON VELVET CURTAINS === */}
        <motion.div
          style={{ x: leftCurtainX }}
          aria-hidden="true"
          className="velvet-curtain-left pointer-events-none absolute inset-y-0 left-0 z-20 w-1/2 border-r-2 border-[#ebd197]/65 shadow-[14px_0_50px_rgba(0,0,0,0.9)]"
        >
          <div className="absolute inset-y-6 right-3 left-4 rounded-l-2xl border border-[#ebd197]/30 sm:inset-y-10 sm:right-5 sm:left-8" />
          <svg
            viewBox="0 0 200 400"
            fill="none"
            className="absolute top-1/2 right-4 h-72 w-36 -translate-y-1/2 opacity-40 sm:h-96 sm:w-48"
          >
            <path
              d="M196 20 C120 20 60 85 60 200 C60 315 120 380 196 380"
              stroke="#faecc8"
              strokeWidth="1.3"
            />
            <path
              d="M196 55 C140 55 95 110 95 200 C95 290 140 345 196 345"
              stroke="#ebd197"
              strokeWidth="1"
              strokeDasharray="4 6"
            />
          </svg>
        </motion.div>

        <motion.div
          style={{ x: rightCurtainX }}
          aria-hidden="true"
          className="velvet-curtain-right pointer-events-none absolute inset-y-0 right-0 z-20 w-1/2 border-l-2 border-[#ebd197]/65 shadow-[-14px_0_50px_rgba(0,0,0,0.9)]"
        >
          <div className="absolute inset-y-6 right-4 left-3 rounded-r-2xl border border-[#ebd197]/30 sm:inset-y-10 sm:right-8 sm:left-5" />
          <svg
            viewBox="0 0 200 400"
            fill="none"
            className="absolute top-1/2 left-4 h-72 w-36 -translate-y-1/2 opacity-40 sm:h-96 sm:w-48"
          >
            <path
              d="M4 20 C80 20 140 85 140 200 C140 315 80 380 4 380"
              stroke="#faecc8"
              strokeWidth="1.3"
            />
            <path
              d="M4 55 C60 55 105 110 105 200 C105 290 60 345 4 345"
              stroke="#ebd197"
              strokeWidth="1"
              strokeDasharray="4 6"
            />
          </svg>
        </motion.div>

        {/* Golden Silk Ribbon Seam */}
        <motion.div
          style={{
            opacity: ribbonOpacity,
            visibility: activeScene === 0 ? "visible" : "hidden",
          }}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-1/2 z-20 w-3 -translate-x-1/2 border-x border-[#fff2c8]/60 bg-gradient-to-b from-[#9c7224] via-[#f6df9e] to-[#9c7224] shadow-[0_0_24px_rgba(235,209,151,0.45)]"
        />

        {/* Foreground Hanging Gold & Ruby Ornaments */}
        <motion.svg
          style={{ x: leftOrnX, y: leftOrnY, rotate: leftOrnRot }}
          viewBox="0 0 140 220"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-2 z-30 h-38 w-24 sm:left-8 sm:h-56 sm:w-36"
        >
          <line x1="48" y1="0" x2="48" y2="112" stroke="#faecc8" strokeWidth="1.2" />
          <rect x="40" y="110" width="16" height="9" rx="2" fill="#ebd197" />
          <circle cx="48" cy="146" r="28" fill="url(#goldBallRed)" stroke="#fff4d2" strokeWidth="1.2" />
          <line x1="102" y1="0" x2="102" y2="74" stroke="#ebd197" strokeOpacity="0.85" strokeWidth="1" />
          <circle cx="102" cy="96" r="18" fill="url(#rubyBallRed)" stroke="#faecc8" strokeWidth="1.1" />
          <defs>
            <radialGradient id="goldBallRed" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#fff7dc" />
              <stop offset="45%" stopColor="#e3bd6b" />
              <stop offset="100%" stopColor="#7a5314" />
            </radialGradient>
            <radialGradient id="rubyBallRed" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#ff667a" />
              <stop offset="50%" stopColor="#a8162a" />
              <stop offset="100%" stopColor="#4a0711" />
            </radialGradient>
          </defs>
        </motion.svg>

        <motion.svg
          style={{ x: rightOrnX, y: rightOrnY, rotate: rightOrnRot }}
          viewBox="0 0 140 220"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-2 z-30 h-38 w-24 sm:right-8 sm:h-56 sm:w-36"
        >
          <line x1="92" y1="0" x2="92" y2="112" stroke="#faecc8" strokeWidth="1.2" />
          <rect x="84" y="110" width="16" height="9" rx="2" fill="#ebd197" />
          <circle cx="92" cy="146" r="28" fill="url(#goldBallRedR)" stroke="#fff4d2" strokeWidth="1.2" />
          <line x1="38" y1="0" x2="38" y2="74" stroke="#ebd197" strokeOpacity="0.85" strokeWidth="1" />
          <circle cx="38" cy="96" r="18" fill="url(#rubyBallRedR)" stroke="#faecc8" strokeWidth="1.1" />
          <defs>
            <radialGradient id="goldBallRedR" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#fff7dc" />
              <stop offset="45%" stopColor="#e3bd6b" />
              <stop offset="100%" stopColor="#7a5314" />
            </radialGradient>
            <radialGradient id="rubyBallRedR" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#ff667a" />
              <stop offset="50%" stopColor="#a8162a" />
              <stop offset="100%" stopColor="#4a0711" />
            </radialGradient>
          </defs>
        </motion.svg>

        {/* === SCENE 0 OVERLAY: INSTANT COVER + GOLDEN CHRISTMAS STAR WAX SEAL === */}
        <motion.div
          style={{
            opacity: coverOpacity,
            y: coverY,
            visibility: activeScene === 0 ? "visible" : "hidden",
          }}
          className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-between px-5 pt-20 pb-10 text-center sm:pt-24 sm:pb-12"
        >
          <div className="max-w-md">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#ebd197]/50 bg-[#24040a]/85 px-4 py-1 text-[10px] font-semibold tracking-[0.28em] text-[#faecc8] uppercase shadow-lg backdrop-blur-md">
              <Sparkles className="h-3 w-3 text-[#ebd197]" />
              You Are Cordially Invited
            </p>
            <h2 className="font-serif-display mt-3 text-4xl leading-tight font-medium text-[#fffaf2] drop-shadow-[0_6px_22px_rgba(0,0,0,0.85)] sm:text-6xl">
              {guestName ? (
                <>
                  For <span className="gold-shimmer italic">{guestName}</span>
                </>
              ) : (
                <span className="gold-shimmer">Merry Christmas</span>
              )}
            </h2>
            <p className="mt-1.5 text-xs font-medium tracking-wider text-[#f3d6db] sm:text-sm">
              {EVENT_CONFIG.title} • Hosted by {EVENT_CONFIG.hosts}
            </p>
          </div>

          {/* Center Tactile Crimson & Golden Christmas Star Wax Seal */}
          <motion.button
            type="button"
            onClick={handleOpenSeal}
            style={{
              rotate: sealRotate,
              scale: sealScale,
              opacity: sealOpacity,
            }}
            aria-label="Open Christmas invitation curtains"
            className={`wax-seal relative flex h-26 w-26 cursor-pointer flex-col items-center justify-center rounded-full border-2 border-[#faecc8]/85 text-[#fff6dc] transition hover:scale-105 active:scale-95 sm:h-30 sm:w-30 ${
              activeScene === 0 ? "pointer-events-auto" : "pointer-events-none"
            }`}
          >
            <motion.span
              animate={{ rotate: 360 }}
              transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
              aria-hidden="true"
              className="pointer-events-none absolute -inset-3 rounded-full border border-dashed border-[#faecc8]/65"
            />
            <div className="flex h-20 w-20 flex-col items-center justify-center rounded-full border border-[#faecc8]/55 sm:h-23 sm:w-23">
              {/* Mini Bethlehem Star inside Seal */}
              <svg
                viewBox="0 0 40 40"
                fill="none"
                className="h-8 w-8 drop-shadow-[0_0_8px_rgba(255,244,205,0.9)]"
                aria-hidden="true"
              >
                <path
                  d="M20 2 L23 16 L36 20 L23 24 L20 38 L17 24 L4 20 L17 16 Z"
                  fill="#fff4d2"
                />
              </svg>
              <span className="mt-0.5 text-[9px] font-bold tracking-[0.26em] text-[#fff4d2] uppercase">
                Open
              </span>
            </div>
          </motion.button>

          <div
            className={`flex flex-col items-center gap-3 ${
              activeScene === 0 ? "pointer-events-auto" : "pointer-events-none"
            }`}
          >
            <p className="rounded-full border border-[#ebd197]/40 bg-[#24040a]/85 px-4 py-1.5 text-[11px] font-semibold tracking-[0.18em] text-[#faecc8] uppercase backdrop-blur-md">
              {EVENT_CONFIG.dateDisplay} • {EVENT_CONFIG.venue.name}
            </p>

            <button
              type="button"
              onClick={handleOpenSeal}
              className="inline-flex items-center gap-2 rounded-full border border-[#faecc8]/60 bg-[#d6b267]/20 px-6 py-2.5 text-xs font-semibold tracking-[0.16em] text-[#fff4d2] uppercase backdrop-blur-md transition hover:bg-[#d6b267]/35"
            >
              <motion.span
                animate={{ y: [0, -4, 0] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
              >
                <ChevronsUp className="h-4 w-4 text-[#faecc8]" />
              </motion.span>
              Scroll or Tap Star to Open
            </button>
          </div>
        </motion.div>

        {/* === INTERACTIVE SCENE PROGRESS RAIL (Desktop right rail + subtle mobile pill) === */}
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
                  className={`text-[10px] font-semibold tracking-[0.2em] uppercase transition ${
                    isActive
                      ? "text-[#faecc8] opacity-100"
                      : "text-[#f0ccd3]/60 opacity-0 group-hover:opacity-100"
                  }`}
                >
                  {scene.label}
                </span>
                <span
                  className={`block rounded-full transition-all ${
                    isActive
                      ? "h-3 w-3 bg-[#faecc8] shadow-[0_0_12px_rgba(250,236,200,0.95)] ring-2 ring-[#8a1529]"
                      : "h-2 w-2 bg-[#ebd197]/40 group-hover:bg-[#ebd197]/80"
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Subtle Mobile Scene Indicator Dots (Centered top below header — never touches cards) */}
        {activeScene > 0 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[56px] left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#ebd197]/25 bg-[#20040a]/70 px-3 py-1 backdrop-blur-md md:hidden"
          >
            {SCENES.map((scene) => (
              <span
                key={scene.id}
                className={`block rounded-full transition-all ${
                  activeScene === scene.id
                    ? "h-1.5 w-4 bg-[#faecc8] shadow-[0_0_8px_rgba(250,236,200,0.9)]"
                    : "h-1.5 w-1.5 bg-[#ebd197]/35"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
