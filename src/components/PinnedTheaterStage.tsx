"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import {
  BellRing,
  ChevronDown,
  Clock,
  ExternalLink,
  MapPin,
  Sparkles,
  Trophy,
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

const SEEN_DOORS_KEY = "xmas_seen_doors_v1";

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
  { id: 2, label: "Details", progress: 0.51 },
  { id: 3, label: "Timetable", progress: 0.76 },
  { id: 4, label: "RSVP", progress: 1.0 },
];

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

  const jumpToProgress = (targetProgress: number, instant = false) => {
    const el = trackRef.current;
    if (!el) return;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: el.offsetTop + scrollable * targetProgress,
      behavior: instant ? "auto" : "smooth",
    });
  };

  const markDoorsSeen = () => {
    try {
      window.localStorage.setItem(SEEN_DOORS_KEY, "1");
    } catch {
      // Ignore storage error
    }
  };

  // Remember if returning guest already opened the doors — skip friction automatically!
  useEffect(() => {
    try {
      if (window.localStorage.getItem(SEEN_DOORS_KEY) === "1") {
        window.requestAnimationFrame(() => jumpToProgress(0.25, true));
      }
    } catch {
      // Ignore
    }
  }, []);

  const handleOpenDoors = () => {
    markDoorsSeen();
    // Soft haptic buzz on supported mobile devices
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
    markDoorsSeen();
    jumpToProgress(0.25);
  };

  useEffect(() => {
    if (jumpToRsvpSignal > 0) {
      markDoorsSeen();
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

      if (next > 0.12 && !celebratedOpenRef.current) {
        celebratedOpenRef.current = true;
        markDoorsSeen();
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

  // --- BACKGROUND LAYER CROSSFADES (Bethlehem Home on Scenes 1-4; Doors are separate!) ---
  const bethlehemOpacity = useTransform(
    progress,
    [0.08, 0.22, 0.86, 1],
    [0.3, 0.55, 0.72, 0.48]
  );
  const bethlehemScale = useTransform(progress, [0.1, 1], [1.14, 1.02]);

  // --- SCENE 0: 3D REALISTIC WOODEN DOUBLE DOORS ---
  const doorLeftRotY = useTransform(progress, [0.02, 0.19], [0, -108]);
  const doorRightRotY = useTransform(progress, [0.02, 0.19], [0, 108]);
  const doorsOpacity = useTransform(progress, [0.14, 0.2], [1, 0]);
  const doorCoverOpacity = useTransform(progress, [0, 0.09], [1, 0]);
  const knockerScale = useTransform(progress, [0, 0.05, 0.11], [1, 1.18, 0.2]);
  const knockerRotate = useTransform(progress, [0, 0.11], [0, 90]);
  const lightBeamOpacity = useTransform(progress, [0, 0.08, 0.18], [0.45, 1, 0]);

  // --- SCENE 1: WELCOME — BRIGHTENED MANU & MINU PORTRAIT + POLAROID STRIP ---
  const s1Opacity = useTransform(progress, [0.14, 0.22, 0.34, 0.4], [0, 1, 1, 0]);
  const s1Y = useTransform(progress, [0.14, 0.22, 0.34, 0.4], [38, 0, 0, -48]);
  const s1Scale = useTransform(progress, [0.14, 0.22, 0.34, 0.4], [0.94, 1, 1, 0.94]);

  // --- SCENE 2: MESSAGE, UGLY SWEATER HOOK & PRACTICAL DETAILS ---
  const s2Opacity = useTransform(progress, [0.37, 0.45, 0.58, 0.65], [0, 1, 1, 0]);
  const s2Y = useTransform(progress, [0.37, 0.45, 0.58, 0.65], [46, 0, 0, -44]);

  // --- SCENE 3: HIGH-CONTRAST PARTY TIMETABLE ---
  const s3Opacity = useTransform(progress, [0.62, 0.7, 0.8, 0.86], [0, 1, 1, 0]);
  const s3Y = useTransform(progress, [0.62, 0.7, 0.8, 0.86], [48, 0, 0, -44]);
  const timelineFill = useTransform(progress, [0.66, 0.82], [0, 1]);

  // --- SCENE 4: FINAL PINNED RSVP SCENE (STOPS CLEANLY HERE!) ---
  const s4Opacity = useTransform(progress, [0.83, 0.9, 1], [0, 1, 1]);
  const s4Y = useTransform(progress, [0.83, 0.91, 1], [44, 0, 0]);

  return (
    <section ref={trackRef} id="rsvp-stage" className="relative h-[510vh]">
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[#240409]">
        {/* === LAYER 0: BETHLEHEM HOME PHOTO BACKDROP + GOLDEN-HOUR VIGNETTE === */}
        <motion.div
          style={{ opacity: bethlehemOpacity }}
          className="pointer-events-none absolute inset-0 z-0"
        >
          <motion.img
            src={assetPath("/images/bethlehem-home.jpg")}
            alt="Cozy wooden Christmas living room with Bethlehem Nativity stable, golden hay, and snow-flocked indoor tree"
            style={{ scale: bethlehemScale }}
            className="h-full w-full object-cover object-center"
          />
          {/* Soft golden-hour warm crimson & pine radial glow instead of heavy muddy black */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#3f0712]/72 via-[#2b050c]/45 to-[#0b2e1e]/82" />
          <div className="absolute inset-0 bg-radial from-[#f3d78e]/12 via-transparent to-[#1d0308]/75" />
        </motion.div>

        {/* Subtle Architectural Gold Frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2 z-15 rounded-[22px] border border-[#f3d78e]/35 sm:inset-4 sm:rounded-[28px]"
        />

        {/* === SCENE 1: BRIGHTENED MANU & MINU PORTRAIT + POLAROID STRIP (z-20 — ABOVE PARTICLES!) === */}
        <motion.div
          style={{
            opacity: s1Opacity,
            y: s1Y,
            scale: s1Scale,
            visibility: activeScene === 1 ? "visible" : "hidden",
          }}
          className={`absolute inset-0 z-20 flex flex-col items-center justify-center px-4 pt-[118px] pb-24 sm:px-6 sm:pt-24 sm:pb-10 md:pr-24 xl:pr-6 ${
            activeScene === 1 ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <div className="max-h-full w-full max-w-4xl overflow-y-auto overscroll-contain py-1">
            <div className="grid items-center gap-4 md:grid-cols-12 md:gap-7">
              {/* Left / Top: Unobstructed Golden-Hour Portrait of Manu & Minu (NO particles on faces!) */}
              <div className="flex flex-col items-center md:col-span-5">
                <TiltCard className="mx-auto w-[176px] sm:w-[235px] md:w-full md:max-w-[310px]">
                  <div className="relative overflow-hidden rounded-t-[140px] rounded-b-[24px] border-2 border-[#f3d78e]/80 bg-[#fffaf2] p-2 shadow-[0_24px_60px_rgba(0,0,0,0.75),0_0_40px_rgba(243,215,142,0.22)]">
                    <div className="relative aspect-[4/5] overflow-hidden rounded-t-[132px] rounded-b-[18px]">
                      <img
                        src={assetPath("/images/manu-minu.jpg")}
                        alt="Manu and Minu smiling warmly in front of their Christmas tree, with Manu wearing a red and black Ho Ho Ho ugly Christmas sweater"
                        className="h-full w-full object-cover object-[42%_18%]"
                      />
                      {/* Soft golden-hour edge glow only — faces stay 100% bright & clear */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 shadow-[inset_0_0_28px_rgba(243,215,142,0.35)]"
                      />
                    </div>
                  </div>
                </TiltCard>
              </div>

              {/* Right / Bottom: Memorable Title, Ugly Sweater Hook & Polaroid Strip */}
              <div className="flex flex-col items-center text-center md:col-span-7 md:items-start md:text-left">
                <div className="flex items-center gap-2">
                  <ChristmasStarGraphic size="sm" className="mx-0" />
                  <p className="inline-flex items-center gap-1.5 rounded-full border border-[#f3d78e]/65 bg-[#6e0d1e]/92 px-3.5 py-1 text-xs font-bold tracking-[0.18em] text-[#fff2cc] uppercase shadow-md">
                    <Sparkles className="h-3.5 w-3.5 text-[#f3d78e]" />
                    {guestName ? `Welcome, ${guestName}!` : "You're Invited"}
                  </p>
                </div>

                <h1 className="font-serif-display mt-2 text-3xl leading-[1.06] font-bold text-[#fffaf2] drop-shadow-[0_6px_20px_rgba(0,0,0,0.85)] sm:text-5xl">
                  <span className="gold-shimmer">{EVENT_CONFIG.title}</span>
                </h1>

                <p className="mt-2 max-w-lg rounded-xl border border-[#f3d78e]/45 bg-[#26050c]/88 px-3.5 py-2 text-sm font-semibold text-[#fff5d6] shadow-md sm:text-base">
                  <Trophy className="mr-1.5 inline h-4 w-4 text-[#f3d78e]" />
                  {EVENT_CONFIG.uglySweaterHook}
                </p>

                {/* Family-feel Polaroid String Strip */}
                <div className="mt-2 w-full">
                  <PolaroidStringStrip />
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 md:justify-start">
                  <button
                    type="button"
                    onClick={() => jumpToProgress(0.51)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#f3d78e]/70 bg-[#134a31] px-5 py-2 text-sm font-bold text-[#fff2cc] shadow-md transition hover:bg-[#196140]"
                  >
                    Party Details
                    <ChevronDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => jumpToProgress(1.0)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-gradient-to-r from-[#c69638] via-[#fff0be] to-[#d6ad52] px-6 py-2 text-sm font-extrabold text-[#2e050c] shadow-lg transition hover:brightness-105"
                  >
                    RSVP by Dec 20
                  </button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* === SCENE 2: MESSAGE, PRACTICAL DETAILS & COUNTDOWN (16px Crisp Text + 3D Tilt!) === */}
        <motion.div
          style={{
            opacity: s2Opacity,
            y: s2Y,
            visibility: activeScene === 2 ? "visible" : "hidden",
          }}
          className={`absolute inset-0 z-20 flex items-center justify-center px-3 pt-[110px] pb-20 sm:px-6 sm:pt-24 sm:pb-10 ${
            activeScene === 2 ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <div className="max-h-full w-full max-w-3xl overflow-y-auto overscroll-contain rounded-[28px]">
            <TiltCard>
              <div className="paper-card relative rounded-[26px] px-5 py-5 text-[#2b0810] sm:rounded-[30px] sm:px-9 sm:py-7">
                <div className="text-center">
                  <p className="text-xs font-extrabold tracking-[0.2em] text-[#134a31] uppercase">
                    {EVENT_CONFIG.greetingHeading}
                  </p>
                  <h2 className="font-serif-display mt-1 text-2xl font-bold text-[#780f21] italic sm:text-4xl">
                    {guestName ? `Dear ${guestName},` : "Dear Friends & Family,"}
                  </h2>
                </div>

                {/* Word-by-Word Reveal Letter at 16px */}
                <div className="mt-3 space-y-2.5 text-left sm:text-center">
                  {EVENT_CONFIG.greetingParagraphs.map((paragraph, idx) => (
                    <WordRevealText
                      key={idx}
                      text={paragraph}
                      active={activeScene === 2}
                      delayBase={idx * 0.25}
                      className="text-base leading-relaxed font-medium text-[#2d0c13]"
                    />
                  ))}
                </div>

                {/* Practical Details Grid (RSVP deadline, Dress code, Indoors, Parking, Kids ages, Bring, Gift Swap) */}
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {EVENT_CONFIG.practicalDetails.map((detail) => (
                    <div
                      key={detail.label}
                      className="rounded-xl border border-[#d6ad52]/45 bg-white/90 px-3.5 py-2 text-left"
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

                {/* Live Countdown Strip */}
                <div className="mt-4 rounded-2xl border border-[#f3d78e]/55 bg-gradient-to-r from-[#780f21] via-[#590a17] to-[#134a31] px-3 py-3 text-center text-[#fffaf2] shadow-lg">
                  <p className="mb-1.5 text-xs font-bold tracking-[0.2em] text-[#fff2cc] uppercase">
                    {countdown?.passed
                      ? "It's Christmas Party Time!"
                      : "Countdown to Fri, Dec 25 • 3:00 PM"}
                  </p>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { label: "Days", value: countdown ? countdown.days : "--" },
                      { label: "Hours", value: countdown ? countdown.hours : "--" },
                      { label: "Mins", value: countdown ? countdown.minutes : "--" },
                      { label: "Secs", value: countdown ? countdown.seconds : "--" },
                    ].map((unit) => (
                      <div
                        key={unit.label}
                        className="rounded-xl border border-[#f3d78e]/35 bg-black/40 py-1.5"
                      >
                        <div className="font-serif-display text-2xl font-bold text-[#fff2cc]">
                          {typeof unit.value === "number"
                            ? String(unit.value).padStart(2, "0")
                            : unit.value}
                        </div>
                        <div className="text-[10px] font-bold tracking-widest text-[#f5d8dc] uppercase">
                          {unit.label}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </TiltCard>
          </div>
        </motion.div>

        {/* === SCENE 3: HIGH-CONTRAST PARTY TIMETABLE (16px Bright Text on Dark Pine Panel!) === */}
        <motion.div
          style={{
            opacity: s3Opacity,
            y: s3Y,
            visibility: activeScene === 3 ? "visible" : "hidden",
          }}
          className={`absolute inset-0 z-20 flex flex-col items-center justify-center px-3 pt-[110px] pb-20 sm:px-6 sm:pt-24 sm:pb-10 ${
            activeScene === 3 ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <div className="max-h-full w-full max-w-2xl overflow-y-auto overscroll-contain rounded-[28px]">
            <div className="rounded-[26px] border-2 border-[#f3d78e]/60 bg-[#062214]/94 p-5 text-white shadow-[0_28px_70px_rgba(0,0,0,0.88)] backdrop-blur-xl sm:rounded-[30px] sm:p-7">
              <div className="mb-4 text-center">
                <p className="text-xs font-bold tracking-[0.22em] text-[#f3d78e] uppercase">
                  Friday, Dec 25 • 3:00 PM – 11:00 PM
                </p>
                <h2 className="font-serif-display mt-0.5 text-3xl font-bold text-white sm:text-4xl">
                  Party Timetable
                </h2>
              </div>

              <div className="relative">
                <div
                  aria-hidden="true"
                  className="absolute top-2 bottom-2 left-[9px] w-px bg-[#f3d78e]/30"
                />
                <motion.div
                  style={{ scaleY: timelineFill }}
                  aria-hidden="true"
                  className="absolute top-2 bottom-2 left-[9px] w-[2px] origin-top bg-gradient-to-b from-[#fff2cc] via-[#f3d78e] to-[#c81d38]"
                />

                <div className="space-y-4 pl-7">
                  {EVENT_CONFIG.schedule.map((item) => (
                    <div key={item.time} className="relative">
                      <span className="absolute top-1.5 -left-[25px] flex h-4 w-4 items-center justify-center rounded-full border border-[#fff2cc] bg-[#b31830]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#fff2cc]" />
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 text-xs font-extrabold tracking-wider text-[#f3d78e] uppercase">
                          <Clock className="h-3.5 w-3.5" />
                          {item.time}
                        </span>
                        <span className="rounded-full bg-[#871124] px-2.5 py-0.5 text-[11px] font-bold text-[#fff2cc]">
                          {item.badge}
                        </span>
                      </div>
                      <h3 className="font-serif-display mt-0.5 text-xl font-bold text-white sm:text-2xl">
                        {item.title}
                      </h3>
                      <p className="mt-0.5 text-base leading-snug text-[#eefaf3]">
                        {item.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Location & Calendar Actions */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#f3d78e]/30 pt-4">
                <div>
                  <p className="text-xs font-bold tracking-wider text-[#f3d78e] uppercase">
                    Hosted Indoors At
                  </p>
                  <p className="text-base font-bold text-white">
                    104 Corapeake Way, Apex, NC 27539
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={EVENT_CONFIG.venue.googleMapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#871124] px-3.5 py-1.5 text-xs font-bold text-white ring-1 ring-[#f3d78e]/55"
                  >
                    <MapPin className="h-3.5 w-3.5 text-[#f3d78e]" />
                    Google Maps
                  </a>
                  <a
                    href={EVENT_CONFIG.venue.appleMapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-1 rounded-full border border-white/30 bg-white/10 px-3.5 py-1.5 text-xs font-bold text-white"
                  >
                    Apple Maps
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <button
                    type="button"
                    onClick={downloadIcsFile}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-gradient-to-r from-[#c69638] via-[#fff0be] to-[#d6ad52] px-3.5 py-1.5 text-xs font-extrabold text-[#2b050b]"
                  >
                    <BellRing className="h-3.5 w-3.5" />
                    Save + Reminder
                  </button>
                  <a
                    href={gcalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="hidden min-h-[40px] items-center gap-1 rounded-full border border-white/30 bg-white/10 px-3.5 py-1.5 text-xs font-bold text-white sm:inline-flex"
                  >
                    Google Cal
                  </a>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* === SCENE 4: FINAL PINNED RSVP SCENE (NO PUBLIC HOST DASHBOARD LINK!) === */}
        <motion.div
          style={{
            opacity: s4Opacity,
            y: s4Y,
            visibility: activeScene === 4 ? "visible" : "hidden",
          }}
          className={`absolute inset-0 z-20 flex flex-col items-center justify-center px-3 pt-[110px] pb-20 sm:px-6 sm:pt-24 sm:pb-10 ${
            activeScene === 4 ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <div className="max-h-full w-full max-w-xl overflow-y-auto overscroll-contain rounded-[28px]">
            <RsvpForm
              defaultGuestName={guestName}
              onYesCelebrate={onYesCelebrate}
            />
            <div className="mt-3 flex flex-wrap items-center justify-center gap-3 text-sm font-semibold text-[#fff5e2]">
              <span>Christmas at Manu &amp; Minu&apos;s • Apex, NC</span>
              <button
                type="button"
                onClick={() => jumpToProgress(0)}
                className="underline decoration-[#f3d78e] underline-offset-4 hover:text-[#f3d78e]"
              >
                Replay Doors
              </button>
            </div>
          </div>
        </motion.div>

        {/* === SCENE 0: REALISTIC CARVED WALNUT CHRISTMAS DOUBLE DOORS === */}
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
