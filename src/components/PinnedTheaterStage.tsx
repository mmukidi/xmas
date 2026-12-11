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
  { id: 0, label: "Invite", progress: 0 },
  { id: 1, label: "Message", progress: 0.34 },
  { id: 2, label: "Timetable", progress: 0.65 },
  { id: 3, label: "RSVP", progress: 1.0 },
];

/**
 * Decorative Pine Evergreen & Red Holly Botanical Corner (30% Pine Green + 60% Red + 10% Gold)
 */
function HollyCorner({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 110 110"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Pine Green Holly Leaves */}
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
      {/* Bright Crimson Holly Berries */}
      <circle cx="22" cy="22" r="6" fill="#c81d38" stroke="#fff2cc" strokeWidth="1" />
      <circle cx="33" cy="17" r="5" fill="#9e142a" stroke="#fff2cc" strokeWidth="0.9" />
      <circle cx="17" cy="33" r="5" fill="#b31830" stroke="#fff2cc" strokeWidth="0.9" />
      {/* Gold Sparkle */}
      <path d="M58 14 L60 20 L66 22 L60 24 L58 30 L56 24 L50 22 L56 20 Z" fill="#fff2cc" />
    </svg>
  );
}

/**
 * 4-Scene Pinned "Main Page Stays Still" Experience:
 * - Starts right away with Manu & Minu's photo in the background + Christmas Star + Fireworks!
 * - Smoothly transitions across Invite -> Warm Message -> Timetable -> Simple RSVP.
 * - Ends cleanly right ON Scene 3 (RSVP) so guests never scroll down past the RSVP!
 */
export function PinnedTheaterStage({
  guestName,
  onYesCelebrate,
  jumpToRsvpSignal,
}: PinnedTheaterStageProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const rawProgress = useMotionValue(0);
  const progress = useSpring(rawProgress, {
    stiffness: 200,
    damping: 30,
    mass: 0.35,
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

      if (next < 0.22) setActiveScene(0);
      else if (next < 0.52) setActiveScene(1);
      else if (next < 0.8) setActiveScene(2);
      else setActiveScene(3);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [rawProgress]);

  // --- BACKGROUND LAYER TRANSITIONS (Manu & Minu photo + festive hearth) ---
  // Manu & Minu photo shines brightly on Scene 0, softly dims behind Message & RSVP!
  const hostPhotoOpacity = useTransform(
    progress,
    [0, 0.22, 0.5, 0.58, 0.78, 0.86, 1],
    [1, 0.45, 0.42, 0.14, 0.14, 0.42, 0.42]
  );
  const hostPhotoScale = useTransform(progress, [0, 0.5, 1], [1.02, 1.1, 1.05]);

  // Fireplace crimson salon softly blooms behind Timetable (Scene 2)
  const hearthBgOpacity = useTransform(progress, [0.46, 0.58, 0.76, 0.86], [0, 0.82, 0.82, 0]);
  const hearthBgScale = useTransform(progress, [0.46, 0.86], [1.14, 1.03]);

  // --- SCENE 0: MANU & MINU WELCOME HERO (0.00 -> 0.22) ---
  const s0Opacity = useTransform(progress, [0, 0.14, 0.23], [1, 1, 0]);
  const s0Y = useTransform(progress, [0, 0.23], [0, -54]);
  const s0Scale = useTransform(progress, [0, 0.23], [1, 0.92]);

  // --- SCENE 1: WARM NC CHRISTMAS MESSAGE & COUNTDOWN (0.22 -> 0.52) ---
  const s1Opacity = useTransform(progress, [0.19, 0.28, 0.45, 0.53], [0, 1, 1, 0]);
  const s1RotateX = useTransform(progress, [0.19, 0.3, 0.45, 0.53], [16, 0, 0, -12]);
  const s1Scale = useTransform(progress, [0.19, 0.3, 0.45, 0.53], [0.88, 1, 1, 0.92]);
  const s1Y = useTransform(progress, [0.19, 0.3, 0.45, 0.53], [52, 0, 0, -44]);

  // --- SCENE 2: PARTY TIMETABLE — KIDS GAMES, FAMILY GAMES, FEAST (0.52 -> 0.80) ---
  const s2Opacity = useTransform(progress, [0.49, 0.58, 0.74, 0.82], [0, 1, 1, 0]);
  const s2Y = useTransform(progress, [0.49, 0.58, 0.74, 0.82], [56, 0, 0, -48]);
  const s2Scale = useTransform(progress, [0.49, 0.58, 0.74, 0.82], [0.92, 1, 1, 0.94]);
  const timelineFill = useTransform(progress, [0.54, 0.75], [0, 1]);

  // --- SCENE 3: FINAL PINNED RSVP SCENE (0.80 -> 1.00 — PAGE STOPS HERE!) ---
  const s3Opacity = useTransform(progress, [0.77, 0.86, 1], [0, 1, 1]);
  const s3Y = useTransform(progress, [0.77, 0.87, 1], [54, 0, 0]);
  const s3Scale = useTransform(progress, [0.77, 0.87, 1], [0.93, 1, 1]);

  return (
    <section ref={trackRef} id="rsvp-stage" className="relative h-[430vh]">
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[#240409]">
        {/* === LAYER 0: MANU & MINU PHOTO BACKGROUND WITH COOL RED/GREEN/GOLD GRAPHICS === */}
        <motion.div
          style={{ opacity: hostPhotoOpacity }}
          className="pointer-events-none absolute inset-0"
        >
          {/* Blurred full-bleed ambient fill for widescreen desktop */}
          <img
            src={assetPath("/images/manu-minu.jpg")}
            alt=""
            className="hidden h-full w-full scale-110 object-cover object-center opacity-50 blur-2xl md:block"
          />

          {/* Crisp centered portrait of Manu & Minu (fills mobile cleanly, art-framed on desktop!) */}
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.img
              src={assetPath("/images/manu-minu.jpg")}
              alt="Manu and Minu smiling beside their glowing Christmas tree"
              style={{ scale: hostPhotoScale }}
              className="h-full w-full object-cover object-[28%_16%] md:max-w-[540px] md:object-[center_18%] md:shadow-[0_0_120px_rgba(243,215,142,0.28)]"
            />
          </div>

          {/* 60% Red + 30% Pine Green + 10% Gold Atmospheric Gradient Scrims */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#4c0814]/75 via-[#2a050b]/28 to-[#220308]/94" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#2e050c]/80 via-transparent to-[#0b3321]/72 md:from-[#3d0610]/92 md:via-transparent md:to-[#0c3522]/90" />
        </motion.div>

        {/* Timetable Background Photo Crossfade */}
        <motion.div
          style={{ opacity: hearthBgOpacity }}
          className="pointer-events-none absolute inset-0"
        >
          <motion.img
            src={assetPath("/images/fireplace-crimson.jpg")}
            alt="Festive Christmas fireplace salon"
            style={{ scale: hearthBgScale }}
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#3b0610]/82 via-[#1f0409]/62 to-[#0b2c1d]/90" />
        </motion.div>

        {/* Permanent Red/Green/Gold Architectural Border & Holly Corners */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 z-10 rounded-[24px] border border-[#f3d78e]/40 sm:inset-5 sm:rounded-[30px]"
        />
        <HollyCorner className="pointer-events-none absolute top-11 left-1 z-15 h-16 w-16 opacity-90 sm:top-12 sm:left-3 sm:h-24 sm:w-24" />
        <HollyCorner className="pointer-events-none absolute top-11 right-1 z-15 h-16 w-16 -scale-x-100 opacity-90 sm:top-12 sm:right-3 sm:h-24 sm:w-24" />

        {/* === SCENE 0: INSTANT MANU & MINU WELCOME + CHRISTMAS STAR + FIREWORKS === */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          style={{
            opacity: s0Opacity,
            y: s0Y,
            scale: s0Scale,
            visibility: activeScene === 0 ? "visible" : "hidden",
          }}
          className={`absolute inset-0 z-20 flex flex-col items-center justify-between px-4 pt-14 pb-20 text-center sm:px-6 sm:pt-16 sm:pb-12 ${
            activeScene === 0 ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          {/* Top Bethlehem Christmas Star + Personalized Welcome */}
          <div className="flex flex-col items-center">
            <ChristmasStarGraphic size="md" className="mb-1" />
            <p className="inline-flex items-center gap-2 rounded-full border border-[#f3d78e]/60 bg-[#6e0d1e]/85 px-4 py-1 text-[10px] font-bold tracking-[0.26em] text-[#fff2cc] uppercase shadow-lg backdrop-blur-md">
              <Sparkles className="h-3 w-3 text-[#f3d78e]" />
              {guestName ? `For ${guestName}` : "You're Invited"}
              <Sparkles className="h-3 w-3 text-[#f3d78e]" />
            </p>
          </div>

          {/* Center open breathing space so Manu & Minu's smiling faces shine clearly! */}
          <div className="min-h-[120px] sm:min-h-[160px]" aria-hidden="true" />

          {/* Bottom Frosted Red+Green Hero Card */}
          <div className="w-full max-w-xl rounded-[24px] border border-[#f3d78e]/50 bg-gradient-to-b from-[#4f0815]/82 via-[#380610]/88 to-[#0e3825]/92 px-5 py-4 shadow-[0_24px_60px_rgba(0,0,0,0.8)] backdrop-blur-md sm:px-8 sm:py-5">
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
                onClick={() => jumpToProgress(0.34)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#f3d78e]/65 bg-[#134a31]/90 px-5 py-2 text-xs font-semibold tracking-wider text-[#fff2cc] uppercase transition hover:bg-[#196140]"
              >
                Explore Party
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

        {/* === SCENE 1: WARM NC CHRISTMAS MESSAGE & COUNTDOWN === */}
        <motion.div
          style={{
            opacity: s1Opacity,
            visibility: activeScene === 1 ? "visible" : "hidden",
          }}
          className={`perspective-1200 absolute inset-0 z-20 flex items-center justify-center px-4 pt-16 pb-20 sm:px-6 sm:pb-12 ${
            activeScene === 1 ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <motion.div
            style={{
              rotateX: s1RotateX,
              scale: s1Scale,
              y: s1Y,
              transformOrigin: "center bottom",
            }}
            className="paper-card relative w-full max-w-2xl overflow-hidden rounded-[26px] px-5 py-6 text-[#2d0a12] sm:rounded-[32px] sm:px-10 sm:py-8"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-2.5 rounded-[20px] border border-[#c69638]/45 sm:inset-3.5 sm:rounded-[24px]"
            />

            <div className="relative z-10 text-center">
              <ChristmasStarGraphic size="sm" className="mb-1" />
              <p className="text-[10px] font-bold tracking-[0.26em] text-[#134a31] uppercase">
                {EVENT_CONFIG.greetingHeading}
              </p>
              <h2 className="font-serif-display mt-1 text-2xl font-bold text-[#780f21] italic sm:text-4xl">
                {guestName ? `Dear ${guestName},` : "Dear Friends & Family,"}
              </h2>

              <div className="my-3 flex items-center justify-center gap-3">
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

              <div className="mt-3.5">
                <p className="text-[11px] text-[#134a31] font-medium">
                  {EVENT_CONFIG.closingLine}
                </p>
                <p className="font-serif-display text-2xl font-bold text-[#780f21]">
                  {EVENT_CONFIG.hosts}
                </p>
              </div>

              {/* 30% Pine Green + 60% Red + 10% Gold Countdown Strip */}
              <div className="mt-4 rounded-2xl border border-[#f3d78e]/55 bg-gradient-to-r from-[#780f21] via-[#590a17] to-[#134a31] px-3 py-3.5 text-[#fffaf2] shadow-lg sm:mt-5 sm:px-5 sm:py-4">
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

        {/* === SCENE 2: PARTY TIMETABLE (KIDS GAMES, FAMILY GAMES, FEAST) + MAPS/CALENDAR === */}
        <motion.div
          style={{
            opacity: s2Opacity,
            y: s2Y,
            scale: s2Scale,
            visibility: activeScene === 2 ? "visible" : "hidden",
          }}
          className={`absolute inset-0 z-20 flex flex-col items-center justify-center px-4 pt-16 pb-20 sm:px-6 sm:pb-12 ${
            activeScene === 2 ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <div className="mb-3 text-center sm:mb-5">
            <p className="text-[10px] font-bold tracking-[0.28em] text-[#f3d78e] uppercase sm:text-[11px]">
              ✦ Friday, Dec 25 • 3:00 PM – 11:00 PM ✦
            </p>
            <h2 className="font-serif-display mt-0.5 text-3xl font-semibold text-[#fffaf2] drop-shadow-md sm:text-5xl">
              Party Timetable
            </h2>
          </div>

          <div className="glass-green relative w-full max-w-2xl rounded-[24px] p-4 sm:rounded-[30px] sm:p-7">
            {/* Glowing Golden Spine */}
            <div
              aria-hidden="true"
              className="absolute top-6 bottom-24 left-[23px] w-px bg-[#f3d78e]/25 sm:left-[35px]"
            />
            <motion.div
              style={{ scaleY: timelineFill }}
              aria-hidden="true"
              className="absolute top-6 bottom-24 left-[23px] w-[2px] origin-top bg-gradient-to-b from-[#fff2cc] via-[#f3d78e] to-[#c81d38] shadow-[0_0_12px_rgba(255,242,204,0.9)] sm:left-[35px]"
            />

            <div className="space-y-3.5 pl-7 sm:space-y-4 sm:pl-10">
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

            {/* Address + Maps + Calendar Reminder Strip */}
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

        {/* === SCENE 3: FINAL PINNED RSVP SCENE (PAGE STOPS CLEANLY HERE!) === */}
        <motion.div
          style={{
            opacity: s3Opacity,
            y: s3Y,
            scale: s3Scale,
            visibility: activeScene === 3 ? "visible" : "hidden",
          }}
          className={`absolute inset-0 z-20 flex flex-col items-center justify-center px-3 pt-[94px] pb-20 sm:px-6 sm:pt-16 sm:pb-10 ${
            activeScene === 3 ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <div className="max-h-full w-full max-w-xl overflow-y-auto overscroll-contain rounded-[28px]">
            <RsvpForm
              defaultGuestName={guestName}
              onYesCelebrate={onYesCelebrate}
            />
            <div className="mt-2.5 flex items-center justify-center gap-4 text-[11px] text-[#f5d8dc]/80">
              <span>Hosted by Manu &amp; Minu • 104 Corapeake Way, Apex, NC</span>
              <Link
                href="/admin"
                className="inline-flex items-center gap-1 text-[#f3d78e] underline decoration-[#f3d78e]/40 underline-offset-2 hover:text-white"
              >
                <Lock className="h-3 w-3" />
                Host
              </Link>
            </div>
          </div>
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
                      : "text-[#f5d8dc]/65 opacity-0 group-hover:opacity-100"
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

        {/* === MOBILE TOP SCENE PILL BAR (Interactive quick jump!) === */}
        <nav
          aria-label="Invitation steps"
          className="fixed top-[54px] left-1/2 z-35 flex -translate-x-1/2 items-center gap-1 rounded-full border border-[#f3d78e]/35 bg-[#33060f]/82 p-1 shadow-lg backdrop-blur-md md:hidden"
        >
          {SCENES.map((scene) => {
            const isActive = activeScene === scene.id;
            return (
              <button
                key={scene.id}
                type="button"
                onClick={() => jumpToProgress(scene.progress)}
                className={`rounded-full px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase transition ${
                  isActive
                    ? "bg-[#134a31] text-[#fff2cc] shadow-xs ring-1 ring-[#f3d78e]/60"
                    : "text-[#f0ccd2]/80"
                }`}
              >
                {scene.label}
              </button>
            );
          })}
        </nav>
      </div>
    </section>
  );
}
