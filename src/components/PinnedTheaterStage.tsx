"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import {
  BellRing,
  BookOpen,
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
import {
  DanceMusicMiniIcon,
  FamilyGamesMiniIcon,
  FoodPlateMiniIcon,
  HolidayDrinkMiniIcon,
  PartyCelebrationMiniIcon,
  RedGreenAttireMiniIcon,
  WineGlassesMiniIcon,
} from "./FestiveMiniIcons";
import { RealisticChristmasDoor } from "./RealisticChristmasDoor";
import { RsvpForm } from "./RsvpForm";
import { TiltCard } from "./TiltCard";
import { WordRevealText } from "./WordRevealText";

interface PinnedTheaterStageProps {
  guestName?: string;
  onYesCelebrate: () => void;
  onStartMusic: () => void;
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
  { id: 2, label: "Invite", progress: 0.51 },
  { id: 3, label: "Timetable", progress: 0.76 },
  { id: 4, label: "RSVP", progress: 1.0 },
];

// Loop cleanly right after Manu's champagne toast (before the baked-in 24.12.2026 frame)
const VIDEO_LOOP_END_SEC = 7.25;
const VIDEO_LOOP_RESTART_SEC = 1.45;

/**
 * Pine Evergreen & Classic Christmas Red Holly Botanical Corner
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
      <circle cx="22" cy="22" r="6" fill="#df1b27" stroke="#fff2cc" strokeWidth="1" />
      <circle cx="33" cy="17" r="5" fill="#c4121d" stroke="#fff2cc" strokeWidth="0.9" />
      <circle cx="17" cy="33" r="5" fill="#d41622" stroke="#fff2cc" strokeWidth="0.9" />
      <path d="M58 14 L60 20 L66 22 L60 24 L58 30 L56 24 L50 22 L56 20 Z" fill="#fff2cc" />
    </svg>
  );
}

/**
 * 5-Scene Apple-Smooth Christmas Cinema Experience:
 * - Scene 0: Seamless 3D split rustic Christmas barn doors; parting the doors glides through the
 *            opening ornaments of Manu & Minu's magical welcome video and starts music at 3/10!
 * - Scene 1: Full Cinema Welcome Video (uncropped 16:9 cinema frame on mobile + IMAX full-bleed on desktop)
 *            with vibrant Christmas Red & Pine Green Apple Liquid Glass accents.
 * - Scene 2: Transparent High-Contrast Invite Message, 1 John 4:7 Verse, Small Icons & Live Countdown
 *            floating over the softly blurred living golden chandelier bokeh video backdrop!
 * - Scene 3: Simple High-Contrast Timetable (Kids Games, Family Games, Food/Wine/Drinks, Music/Dance/Party) & Dress Code
 * - Scene 4: Final Pinned VIP RSVP + Host Admin Dashboard Link (PIN 3646)
 */
export function PinnedTheaterStage({
  guestName,
  onYesCelebrate,
  onStartMusic,
  jumpToRsvpSignal,
}: PinnedTheaterStageProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const bgVideoRef = useRef<HTMLVideoElement | null>(null);
  const mobileVideoRef = useRef<HTMLVideoElement | null>(null);
  const doorMusicStartedRef = useRef(false);
  const videoPlayingRef = useRef(false);

  const rawProgress = useMotionValue(0);
  // Silky, damped Apple-grade spring physics for buttery smooth transitions
  const progress = useSpring(rawProgress, {
    stiffness: 115,
    damping: 26,
    mass: 0.52,
  });

  const [activeScene, setActiveScene] = useState(0);
  const [countdown, setCountdown] = useState<TimeRemaining | null>(null);
  const gcalUrl = buildGoogleCalendarUrl();
  const welcomeVideoSrc = assetPath("/video/christmas-welcome.mp4");

  useEffect(() => {
    setCountdown(getTimeRemaining(EVENT_CONFIG.dateIso));
    const timer = window.setInterval(() => {
      setCountdown(getTimeRemaining(EVENT_CONFIG.dateIso));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const syncVideosPlay = useCallback((restartFromIntro = false) => {
    videoPlayingRef.current = true;
    const videos = [bgVideoRef.current, mobileVideoRef.current];
    for (const vid of videos) {
      if (!vid) continue;
      if (restartFromIntro) {
        try {
          vid.currentTime = 0;
        } catch {
          // ignore if metadata not yet loaded
        }
      }
      if (vid.paused) {
        vid.play().catch(() => {});
      }
    }
  }, []);

  const scrubVideosTo = useCallback((seconds: number) => {
    const videos = [bgVideoRef.current, mobileVideoRef.current];
    for (const vid of videos) {
      if (!vid || vid.readyState < 1) continue;
      if (!vid.paused) vid.pause();
      try {
        if (Math.abs(vid.currentTime - seconds) > 0.04) {
          vid.currentTime = seconds;
        }
      } catch {
        // ignore seek error
      }
    }
  }, []);

  const handleVideoTimeUpdate = useCallback(
    (e: React.SyntheticEvent<HTMLVideoElement>) => {
      const vid = e.currentTarget;
      // Loop smoothly right after Manu's champagne toast so the grand hall & confetti stay alive
      if (vid.currentTime >= VIDEO_LOOP_END_SEC) {
        vid.currentTime = VIDEO_LOOP_RESTART_SEC;
        if (vid.paused && videoPlayingRef.current) {
          vid.play().catch(() => {});
        }
      }
    },
    []
  );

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
    doorMusicStartedRef.current = true;
    onStartMusic();
    syncVideosPlay(true);
    jumpToProgress(0.25);
  };

  const handleSkipDoors = () => {
    doorMusicStartedRef.current = true;
    onStartMusic();
    syncVideosPlay(true);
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

      // Start music softly & kick off the video as soon as the doors open via scroll
      if (next > 0.04 && !doorMusicStartedRef.current) {
        doorMusicStartedRef.current = true;
        onStartMusic();
      }

      if (next <= 0.015) {
        // Closed doors: hold cleanly on the opening glittering ornament frame
        videoPlayingRef.current = false;
        scrubVideosTo(0);
      } else if (next < 0.13 && !videoPlayingRef.current) {
        // Scroll-driven ornament glide while parting the doors!
        const doorFraction = (next - 0.015) / (0.13 - 0.015);
        scrubVideosTo(Math.min(1.5, doorFraction * 1.5));
      } else if (next >= 0.13 && !videoPlayingRef.current) {
        // Doors open -> seamless handoff to silky 60fps cinema playback!
        syncVideosPlay(false);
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
  }, [rawProgress, onStartMusic, scrubVideosTo, syncVideosPlay]);

  // --- LIVING CINEMA VIDEO & CHRISTMAS RED/GREEN AURA CROSSFADES ---
  const videoBgOpacity = useTransform(
    progress,
    [0, 0.12, 0.36, 0.48, 0.84, 1],
    [0.55, 1, 1, 0.36, 0.32, 0.36]
  );
  const videoBgScale = useTransform(progress, [0, 0.3, 0.65, 1], [1.08, 1, 1.07, 1.1]);
  // Soft depth-of-field blur increases gracefully on Scenes 2-4 so twinkling chandeliers become living bokeh!
  const videoBgFilter = useTransform(
    progress,
    [0.12, 0.34, 0.46, 1],
    ["blur(0px)", "blur(0px)", "blur(10px)", "blur(12px)"]
  );

  // Vibrant Christmas Red & Pine Green atmospheric glow behind Scenes 2-4
  const festiveAuraOpacity = useTransform(
    progress,
    [0.34, 0.45, 0.82, 1],
    [0, 0.92, 0.92, 0.78]
  );

  // --- SCENE 0: 3D SPLIT RUSTIC CHRISTMAS BARN DOORS ---
  const doorLeftRotY = useTransform(progress, [0.02, 0.19], [0, -108]);
  const doorRightRotY = useTransform(progress, [0.02, 0.19], [0, 108]);
  const doorsOpacity = useTransform(progress, [0.14, 0.2], [1, 0]);
  const doorCoverOpacity = useTransform(progress, [0, 0.09], [1, 0]);
  const knockerScale = useTransform(progress, [0, 0.05, 0.11], [1, 1.18, 0.2]);
  const knockerRotate = useTransform(progress, [0, 0.11], [0, 90]);
  const lightBeamOpacity = useTransform(progress, [0, 0.08, 0.18], [0.45, 1, 0]);

  // --- SCENE 1: CINEMA VIDEO WELCOME HERO ---
  const s1Opacity = useTransform(progress, [0.14, 0.22, 0.34, 0.41], [0, 1, 1, 0]);
  const s1Y = useTransform(progress, [0.14, 0.22, 0.34, 0.41], [28, 0, 0, -28]);
  const s1Scale = useTransform(progress, [0.14, 0.22, 0.34, 0.41], [0.96, 1, 1, 1.03]);

  // --- SCENE 2: TRANSPARENT HIGH-CONTRAST INVITE MESSAGE & BIBLE VERSE ---
  const s2Opacity = useTransform(progress, [0.37, 0.45, 0.58, 0.65], [0, 1, 1, 0]);
  const s2RotateX = useTransform(progress, [0.37, 0.46, 0.58, 0.65], [9, 0, 0, -7]);
  const s2Scale = useTransform(progress, [0.37, 0.46, 0.58, 0.65], [0.94, 1, 1, 1.03]);
  const s2Y = useTransform(progress, [0.37, 0.46, 0.58, 0.65], [34, 0, 0, -30]);

  // --- SCENE 3: SIMPLE HIGH-CONTRAST TIMETABLE, SMALL ICONS & DRESS CODE ---
  const s3Opacity = useTransform(progress, [0.62, 0.7, 0.8, 0.86], [0, 1, 1, 0]);
  const s3Y = useTransform(progress, [0.62, 0.7, 0.8, 0.86], [36, 0, 0, -30]);
  const s3Scale = useTransform(progress, [0.62, 0.7, 0.8, 0.86], [0.95, 1, 1, 1.03]);
  const timelineFill = useTransform(progress, [0.66, 0.82], [0, 1]);

  // --- SCENE 4: FINAL PINNED VIP RSVP SCENE (PAGE STOPS HERE!) ---
  const s4Opacity = useTransform(progress, [0.83, 0.9, 1], [0, 1, 1]);
  const s4Y = useTransform(progress, [0.83, 0.91, 1], [34, 0, 0]);
  const s4Scale = useTransform(progress, [0.83, 0.91, 1], [0.95, 1, 1]);

  return (
    <section ref={trackRef} id="rsvp-stage" className="relative h-[520vh]">
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[#2c0406]">
        {/* === LAYER 0A: FULL-BLEED CINEMA VIDEO STAGE (IMAX ON DESKTOP + LIVING BOKEH ON MOBILE & SCENES 2-4) === */}
        <motion.div
          style={{
            opacity: videoBgOpacity,
            scale: videoBgScale,
            filter: videoBgFilter,
          }}
          className="pointer-events-none absolute inset-0 z-[1]"
        >
          <video
            ref={bgVideoRef}
            src={welcomeVideoSrc}
            poster={assetPath("/images/manu-minu.jpg")}
            muted
            playsInline
            preload="auto"
            onTimeUpdate={handleVideoTimeUpdate}
            aria-label="Manu and Minu welcoming you to their Christmas celebration in a glowing holiday hall"
            className="h-full w-full object-cover object-center blur-md brightness-75 md:blur-none md:brightness-100"
          />
          {/* Subtle top & bottom framing only — center chandelier hall & Manu's toast stay razor sharp on desktop */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#45060a]/45 via-transparent to-[#2b0406]/82" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#59070c]/32 via-transparent to-[#0c3b25]/32" />
        </motion.div>

        {/* === LAYER 0B: VIBRANT CHRISTMAS RED, PINE GREEN & CHAMPAGNE GOLD ATMOSPHERIC AURA (SCENES 2-4) === */}
        <motion.div
          style={{ opacity: festiveAuraOpacity }}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2]"
        >
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_88%_62%_at_50%_8%,rgba(198,20,30,0.72),transparent_72%),radial-gradient(ellipse_65%_55%_at_14%_86%,rgba(18,76,49,0.66),transparent_68%),radial-gradient(ellipse_65%_55%_at_86%_82%,rgba(18,76,49,0.62),transparent_68%),radial-gradient(circle_at_50%_46%,rgba(243,215,142,0.18),transparent_55%)]" />
        </motion.div>

        {/* Permanent Ornate Gold & Pine Holly Botanical Frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 z-[15] rounded-[24px] border border-white/25 sm:inset-5 sm:rounded-[30px]"
        />
        <HollyCorner className="pointer-events-none absolute top-11 left-1 z-[15] h-16 w-16 opacity-90 sm:top-12 sm:left-3 sm:h-24 sm:w-24" />
        <HollyCorner className="pointer-events-none absolute top-11 right-1 z-[15] h-16 w-16 -scale-x-100 opacity-90 sm:top-12 sm:right-3 sm:h-24 sm:w-24" />

        {/* === SCENE 1: CINEMA VIDEO WELCOME HERO === */}
        <motion.div
          style={{
            opacity: s1Opacity,
            y: s1Y,
            scale: s1Scale,
            visibility: activeScene === 1 ? "visible" : "hidden",
          }}
          className={`absolute inset-0 z-20 flex flex-col items-center justify-between pr-11 pl-4 pt-[86px] pb-[78px] text-center sm:px-6 sm:pt-18 sm:pb-8 ${
            activeScene === 1 ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          {/* Top Star & Grand VIP Personalized Welcome Ribbon */}
          <div className="flex flex-col items-center">
            <ChristmasStarGraphic size="sm" className="mb-1 sm:mb-1.5" />
            {guestName ? (
              <div className="rounded-full border border-[#f3d78e]/85 bg-gradient-to-r from-[#b8111b]/92 via-[#940c14]/90 to-[#134a31]/92 px-4 py-1 shadow-[0_12px_36px_rgba(0,0,0,0.6),0_0_24px_rgba(243,215,142,0.35)] backdrop-blur-xl sm:px-6 sm:py-1.5">
                <p className="inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-[0.18em] text-[#fff2cc] uppercase sm:gap-2 sm:text-xs">
                  <Sparkles className="h-3.5 w-3.5 text-[#f3d78e]" />
                  Grand Welcome,{" "}
                  <span className="font-serif-display text-base font-bold tracking-normal text-white italic sm:text-lg">
                    {guestName}
                  </span>
                  <Sparkles className="h-3.5 w-3.5 text-[#f3d78e]" />
                </p>
              </div>
            ) : (
              <p className="apple-glass-pill inline-flex items-center gap-2 rounded-full px-4 py-1 text-[11px] font-bold tracking-[0.22em] text-[#fff2cc] uppercase">
                <Sparkles className="h-3.5 w-3.5 text-[#f3d78e]" />
                Welcome Into Our Home
                <Sparkles className="h-3.5 w-3.5 text-[#f3d78e]" />
              </p>
            )}
          </div>

          {/* Mobile Uncropped 16:9 Cinema Frame (shows 100% of Manu & Minu's hall, tree & champagne toast!) */}
          <div className="my-2 w-full max-w-md md:hidden">
            <div className="relative aspect-video w-full overflow-hidden rounded-[22px] border border-[#f3d78e]/70 bg-black/50 shadow-[0_24px_60px_rgba(0,0,0,0.82),0_0_32px_rgba(243,215,142,0.2)]">
              <video
                ref={mobileVideoRef}
                src={welcomeVideoSrc}
                poster={assetPath("/images/manu-minu.jpg")}
                muted
                playsInline
                preload="auto"
                onTimeUpdate={handleVideoTimeUpdate}
                className="h-full w-full object-cover object-center"
              />
              {/* Subtle golden rim reflection */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[22px] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]"
              />
            </div>
          </div>

          {/* Desktop Open Cinema Viewing Window so Full-Bleed Video & Champagne Toast Shine Unobstructed */}
          <div className="hidden min-h-[240px] md:block" aria-hidden="true" />

          {/* Sleek Translucent Christmas-Red & Pine Liquid Glass Action Card */}
          <div className="apple-glass-red w-full max-w-xl rounded-[24px] px-4 py-3 sm:rounded-[28px] sm:px-7 sm:py-4">
            <p className="text-[10px] font-bold tracking-[0.24em] text-[#fff2cc] uppercase sm:text-xs">
              {guestName
                ? `Manu & Minu Warmly Welcome ${guestName}`
                : "Manu & Minu Invite You To"}
            </p>
            <h1 className="font-serif-display mt-0.5 text-[26px] leading-tight font-bold tracking-[-0.015em] text-white drop-shadow-md sm:text-4xl">
              <span className="gold-shimmer">{EVENT_CONFIG.title}</span>
            </h1>

            <p className="mt-1 text-xs font-semibold text-white/95 sm:text-sm">
              {EVENT_CONFIG.partyHighlight}
            </p>

            <div className="mt-1.5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 text-xs font-semibold text-[#fff2cc]">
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

            <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2 sm:mt-3">
              <button
                type="button"
                onClick={() => jumpToProgress(0.51)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/35 bg-[#134a31]/90 px-4 py-1.5 text-xs font-bold tracking-wider text-white uppercase backdrop-blur-md transition hover:bg-[#196140] sm:min-h-[40px] sm:px-5"
              >
                Read Invite
                <ChevronDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => jumpToProgress(1.0)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-gradient-to-r from-[#c69638] via-[#fff0be] to-[#d6ad52] px-5 py-1.5 text-xs font-extrabold tracking-wider text-[#360508] uppercase shadow-lg transition hover:brightness-105 active:scale-95 sm:min-h-[40px] sm:px-6"
              >
                RSVP by Dec 20
              </button>
              <button
                type="button"
                onClick={downloadIcsFile}
                className="hidden min-h-[40px] items-center gap-1.5 rounded-full border border-white/35 bg-white/14 px-4 py-1.5 text-xs font-bold text-white backdrop-blur-md transition hover:bg-white/24 sm:inline-flex"
              >
                <BellRing className="h-3.5 w-3.5 text-[#f3d78e]" />
                Save
              </button>
            </div>
          </div>
        </motion.div>

        {/* === SCENE 2: TRANSPARENT HIGH-CONTRAST INVITE MESSAGE, 1 JOHN 4:7 & SMALL PARTY ICONS === */}
        <motion.div
          style={{
            opacity: s2Opacity,
            visibility: activeScene === 2 ? "visible" : "hidden",
          }}
          className={`perspective-1200 absolute inset-0 z-20 flex items-center justify-center pr-11 pl-3 pt-[86px] pb-20 sm:px-6 sm:pt-20 sm:pb-10 ${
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
              <div className="relative overflow-hidden rounded-[28px] border border-white/30 bg-gradient-to-b from-[#6e090f]/74 via-[#45060a]/74 to-[#0a2e1d]/76 px-5 py-5 text-white shadow-[0_28px_75px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,255,255,0.34)] backdrop-blur-2xl backdrop-saturate-185 [text-shadow:0_1px_8px_rgba(0,0,0,0.55)] sm:rounded-[32px] sm:px-9 sm:py-7">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-2.5 rounded-[22px] border border-[#f3d78e]/32 sm:inset-3.5 sm:rounded-[25px]"
                />

                <div className="relative z-10 text-center">
                  <ChristmasStarGraphic size="sm" className="mb-1" />
                  <p className="text-xs font-extrabold tracking-[0.22em] text-[#fff2cc] uppercase">
                    {EVENT_CONFIG.greetingHeading}
                  </p>
                  <h2 className="font-serif-display mt-1 text-3xl font-bold text-white italic sm:text-5xl">
                    {guestName ? (
                      <>
                        Dearest{" "}
                        <span className="gold-shimmer">{guestName}</span>,
                      </>
                    ) : (
                      "Dear Friends & Family,"
                    )}
                  </h2>

                  <div className="my-2.5 flex items-center justify-center gap-3">
                    <span className="h-px w-16 bg-gradient-to-r from-transparent to-[#f3d78e]" />
                    <span className="font-serif-display text-base text-[#fff2cc]">✦</span>
                    <span className="h-px w-16 bg-gradient-to-l from-transparent to-[#f3d78e]" />
                  </div>

                  {/* Simple Family & Friends Christmas Scripture */}
                  <blockquote className="mx-auto my-3 max-w-xl rounded-2xl border border-[#f3d78e]/50 bg-gradient-to-r from-[#a80f18]/78 via-[#730910]/82 to-[#0e422b]/78 px-4 py-3 text-center shadow-inner">
                    <p className="inline-flex items-center gap-1.5 text-[10px] font-extrabold tracking-[0.22em] text-[#fff2cc] uppercase">
                      <BookOpen className="h-3.5 w-3.5 text-[#f3d78e]" />
                      Christmas Scripture
                    </p>
                    <p className="font-serif-display mt-1 text-lg leading-snug font-semibold text-white italic sm:text-xl">
                      {EVENT_CONFIG.bibleVerse.text}
                    </p>
                    <footer className="mt-1 text-xs font-bold tracking-widest text-[#f3d78e] uppercase">
                      — {EVENT_CONFIG.bibleVerse.reference}
                    </footer>
                  </blockquote>

                  {/* Crisp High-Contrast Simple Invite Message */}
                  <div className="space-y-2.5 text-left sm:text-center">
                    {guestName && (
                      <p className="text-[15.5px] leading-relaxed font-semibold text-[#fff2cc] sm:text-base">
                        We would be truly honored to celebrate Christmas Day with you,{" "}
                        <span className="underline decoration-[#f3d78e]/70 underline-offset-4">
                          {guestName}
                        </span>
                        !
                      </p>
                    )}
                    {EVENT_CONFIG.greetingParagraphs.map((paragraph, idx) => (
                      <WordRevealText
                        key={idx}
                        text={paragraph}
                        active={activeScene === 2}
                        delayBase={idx * 0.2}
                        className="text-[15.5px] leading-relaxed font-medium text-white sm:text-base"
                      />
                    ))}
                  </div>

                  {/* Crisp Small Illustrated Icons: Games, Food, Wine, Drinks, Music & Dance, Party */}
                  <div className="mt-4 grid grid-cols-3 gap-1.5 rounded-2xl border border-white/22 bg-black/32 p-2.5 sm:grid-cols-6 sm:gap-2 sm:p-3">
                    {[
                      { icon: <FamilyGamesMiniIcon className="h-7 w-7 sm:h-8 sm:w-8" />, label: "Games" },
                      { icon: <FoodPlateMiniIcon className="h-7 w-7 sm:h-8 sm:w-8" />, label: "Food" },
                      { icon: <WineGlassesMiniIcon className="h-7 w-7 sm:h-8 sm:w-8" />, label: "Wine" },
                      { icon: <HolidayDrinkMiniIcon className="h-7 w-7 sm:h-8 sm:w-8" />, label: "Drinks" },
                      { icon: <DanceMusicMiniIcon className="h-7 w-7 sm:h-8 sm:w-8" />, label: "Music & Dance" },
                      { icon: <PartyCelebrationMiniIcon className="h-7 w-7 sm:h-8 sm:w-8" />, label: "Party" },
                    ].map((badge) => (
                      <div
                        key={badge.label}
                        className="flex flex-col items-center justify-center rounded-xl border border-white/15 bg-white/8 px-1 py-2 text-center"
                      >
                        {badge.icon}
                        <span className="mt-1 text-[10px] leading-tight font-bold text-[#fff5d8] sm:text-[11px]">
                          {badge.label}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-3.5">
                    <p className="text-xs font-semibold tracking-wider text-[#f3d78e] uppercase">
                      {EVENT_CONFIG.closingLine}
                    </p>
                    <p className="font-serif-display text-2xl font-bold text-[#fff2cc] sm:text-3xl">
                      {EVENT_CONFIG.hosts}
                    </p>
                  </div>

                  {/* Live Countdown */}
                  <div className="mt-3.5 rounded-2xl border border-[#f3d78e]/50 bg-gradient-to-r from-[#b8111b]/90 via-[#8f0c14]/90 to-[#134a31]/90 px-3 py-3 sm:px-5">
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
                          className="rounded-xl border border-white/22 bg-black/35 py-1.5 text-center"
                        >
                          <div className="font-serif-display text-2xl font-bold text-[#fff2cc] sm:text-3xl">
                            {typeof unit.value === "number"
                              ? String(unit.value).padStart(2, "0")
                              : unit.value}
                          </div>
                          <div className="text-[10px] font-bold tracking-[0.16em] text-white/90 uppercase">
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

        {/* === SCENE 3: SIMPLE HIGH-CONTRAST TIMETABLE, SMALL ICONS & RED/GREEN DRESS CODE === */}
        <motion.div
          style={{
            opacity: s3Opacity,
            y: s3Y,
            scale: s3Scale,
            visibility: activeScene === 3 ? "visible" : "hidden",
          }}
          className={`absolute inset-0 z-20 flex flex-col items-center justify-center pr-11 pl-3 pt-[86px] pb-20 sm:px-6 sm:pt-20 sm:pb-10 md:pr-20 xl:pr-6 ${
            activeScene === 3 ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <div className="max-h-full w-full max-w-3xl overflow-y-auto overscroll-contain rounded-[30px] py-1">
            <div className="mb-2.5 text-center">
              <p className="inline-flex items-center gap-1.5 rounded-full border border-white/28 bg-[#8f0c14]/65 px-3.5 py-0.5 text-[11px] font-bold tracking-[0.22em] text-[#fff2cc] uppercase backdrop-blur-xl">
                ✦ Friday, Dec 25 • 3:00 PM – 11:00 PM ✦
              </p>
              <h2 className="font-serif-display mt-1 text-3xl font-bold text-white drop-shadow-md sm:text-5xl">
                Party Timetable &amp; Details
              </h2>
            </div>

            {/* Transparent High-Contrast Optical Deep Pine Glass Panel */}
            <div className="relative rounded-[28px] border border-white/30 bg-[#082919]/74 p-4 text-white shadow-[0_28px_75px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.3)] backdrop-blur-2xl backdrop-saturate-185 [text-shadow:0_1px_8px_rgba(0,0,0,0.58)] sm:rounded-[32px] sm:p-6">
              {/* Compact Row of Small Food, Drinks, Games, Music, Dance & Party Icons */}
              <div className="mb-4 flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-white/18 bg-black/28 px-3 py-2">
                {[
                  { icon: <FamilyGamesMiniIcon className="h-5 w-5" />, label: "Kids & Family Games" },
                  { icon: <FoodPlateMiniIcon className="h-5 w-5" />, label: "Food" },
                  { icon: <WineGlassesMiniIcon className="h-5 w-5" />, label: "Wine & Drinks" },
                  { icon: <DanceMusicMiniIcon className="h-5 w-5" />, label: "Music & Dance" },
                  { icon: <PartyCelebrationMiniIcon className="h-5 w-5" />, label: "Party" },
                ].map((chip) => (
                  <span
                    key={chip.label}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-2.5 py-1 text-xs font-semibold text-[#fff5d8]"
                  >
                    {chip.icon}
                    {chip.label}
                  </span>
                ))}
              </div>

              {/* Animated Timetable */}
              <div className="relative">
                <div
                  aria-hidden="true"
                  className="absolute top-2 bottom-2 left-[9px] w-px bg-white/25"
                />
                <motion.div
                  style={{ scaleY: timelineFill }}
                  aria-hidden="true"
                  className="absolute top-2 bottom-2 left-[9px] w-[2px] origin-top bg-gradient-to-b from-[#fff2cc] via-[#f3d78e] to-[#df1b27] shadow-[0_0_12px_rgba(255,242,204,0.9)]"
                />

                <div className="space-y-3 pl-7 sm:space-y-3.5 sm:pl-9">
                  {EVENT_CONFIG.schedule.map((item) => (
                    <div key={item.time} className="relative">
                      <span className="absolute top-1.5 -left-[25px] flex h-4 w-4 items-center justify-center rounded-full border border-[#fff2cc] bg-[#d41622] shadow-[0_0_10px_rgba(255,242,204,0.9)] sm:-left-[33px]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#fff2cc]" />
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 text-xs font-extrabold tracking-wider text-[#f3d78e] uppercase">
                          <Clock className="h-3.5 w-3.5" />
                          {item.time}
                        </span>
                        <span className="rounded-full border border-white/22 bg-[#c4121d]/92 px-2.5 py-0.5 text-[11px] font-bold tracking-wider text-[#fff2cc] uppercase">
                          {item.badge}
                        </span>
                      </div>
                      <h3 className="font-serif-display mt-0.5 text-xl font-bold text-white sm:text-2xl">
                        {item.title}
                      </h3>
                      <p className="mt-0.5 text-[15px] leading-snug text-[#f2fbf6] sm:text-base">
                        {item.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Dress Code Highlight Card (Classic Christmas Red or Pine Green or Sweaters) */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#f3d78e]/50 bg-gradient-to-r from-[#b8111b]/82 via-[#7a0a10]/82 to-[#124a30]/82 px-4 py-3">
                <div className="flex items-center gap-3">
                  <RedGreenAttireMiniIcon className="h-9 w-9 shrink-0" />
                  <div className="text-left">
                    <p className="text-[11px] font-extrabold tracking-[0.2em] text-[#fff2cc] uppercase">
                      Dress Code
                    </p>
                    <p className="text-sm font-bold text-white sm:text-base">
                      Red or Green — festive sweaters, dresses, or holiday colors!
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/35 px-2.5 py-1 text-xs font-bold text-white">
                    <span className="h-3 w-3 rounded-full bg-[#df1b27] ring-1 ring-white/75" />
                    Red
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/35 px-2.5 py-1 text-xs font-bold text-white">
                    <span className="h-3 w-3 rounded-full bg-[#15603d] ring-1 ring-white/75" />
                    Green
                  </span>
                </div>
              </div>

              {/* Practical Party Info Grid */}
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {EVENT_CONFIG.practicalDetails
                  .filter((d) => d.label !== "Dress Code")
                  .map((detail) => (
                    <div
                      key={detail.label}
                      className="rounded-xl border border-white/18 bg-black/32 px-3 py-1.5 text-left"
                    >
                      <span className="text-[11px] font-extrabold tracking-wider text-[#f3d78e] uppercase">
                        {detail.label}:{" "}
                      </span>
                      <span className="text-sm font-medium text-white">
                        {detail.value}
                      </span>
                    </div>
                  ))}
              </div>

              {/* Address, Maps & Calendar Save */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/20 pt-3.5">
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
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/30 bg-[#c4121d]/92 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#df1b27]"
                  >
                    <MapPin className="h-3.5 w-3.5 text-[#f3d78e]" />
                    Google Maps
                  </a>
                  <a
                    href={EVENT_CONFIG.venue.appleMapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-white/30 bg-white/12 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-white/22"
                  >
                    Apple Maps
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <button
                    type="button"
                    onClick={downloadIcsFile}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-gradient-to-r from-[#c69638] via-[#fff0be] to-[#d6ad52] px-3.5 py-1.5 text-xs font-extrabold text-[#360508]"
                  >
                    <BellRing className="h-3.5 w-3.5" />
                    Save + Reminder
                  </button>
                  <a
                    href={gcalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="hidden min-h-[38px] items-center gap-1 rounded-full border border-white/30 bg-white/12 px-3.5 py-1.5 text-xs font-bold text-white sm:inline-flex"
                  >
                    Google Cal
                  </a>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* === SCENE 4: FINAL PINNED VIP RSVP SCENE + HOST ADMIN LINK === */}
        <motion.div
          style={{
            opacity: s4Opacity,
            y: s4Y,
            scale: s4Scale,
            visibility: activeScene === 4 ? "visible" : "hidden",
          }}
          className={`absolute inset-0 z-20 flex flex-col items-center justify-center pr-11 pl-3 pt-[86px] pb-20 sm:px-6 sm:pt-20 sm:pb-10 ${
            activeScene === 4 ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <div className="max-h-full w-full max-w-xl overflow-y-auto overscroll-contain rounded-[28px]">
            <RsvpForm
              defaultGuestName={guestName}
              onYesCelebrate={onYesCelebrate}
            />
            <div className="apple-glass-pill mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 rounded-full px-4 py-2 text-xs font-semibold text-white sm:text-sm">
              <span>Hosted by Manu &amp; Minu • Apex, NC</span>
              <button
                type="button"
                onClick={() => jumpToProgress(0)}
                className="text-[#f3d78e] underline decoration-[#f3d78e]/70 underline-offset-4 hover:text-white"
              >
                Replay Doors
              </button>
              <Link
                href="/admin"
                className="inline-flex items-center gap-1 font-bold text-[#fff2cc] underline decoration-[#f3d78e]/70 underline-offset-4 hover:text-white"
              >
                <Lock className="h-3 w-3 text-[#f3d78e]" />
                Host Admin
              </Link>
            </div>
          </div>
        </motion.div>

        {/* === SCENE 0: 3D SPLIT RUSTIC CHRISTMAS BARN DOORS === */}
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

        {/* === UNIFIED SLEEK RIGHT-SIDE VERTICAL SCROLL RAIL (MOBILE + DESKTOP!) === */}
        <nav
          aria-label="Invitation scenes"
          className="fixed top-1/2 right-1.5 z-35 flex -translate-y-1/2 flex-col items-center gap-1.5 rounded-full border border-white/28 bg-[#7a0a10]/62 px-1.5 py-2.5 shadow-xl backdrop-blur-xl md:right-4 md:items-end md:gap-2.5 md:rounded-none md:border-0 md:bg-transparent md:p-0 md:shadow-none md:backdrop-blur-none"
        >
          {SCENES.map((scene) => {
            const isActive = activeScene === scene.id;
            return (
              <button
                key={scene.id}
                type="button"
                onClick={() => jumpToProgress(scene.progress)}
                aria-label={`Go to ${scene.label}`}
                title={scene.label}
                className="group flex h-6 min-w-[22px] items-center justify-center gap-2.5 py-0.5 text-right md:h-auto md:min-w-0 md:justify-end"
              >
                <span
                  className={`hidden text-xs font-bold tracking-wider uppercase transition md:inline ${
                    isActive
                      ? "text-[#fff2cc] opacity-100"
                      : "text-white/80 opacity-0 group-hover:opacity-100"
                  }`}
                >
                  {scene.label}
                </span>
                <span
                  className={`block rounded-full transition-all duration-300 ${
                    isActive
                      ? "h-5 w-2 bg-[#fff2cc] shadow-[0_0_12px_rgba(255,242,204,0.95)] ring-1 ring-[#134a31] md:h-3.5 md:w-3.5 md:ring-2"
                      : "h-2 w-2 bg-white/60 group-hover:bg-[#fff2cc] md:h-2.5 md:w-2.5"
                  }`}
                />
              </button>
            );
          })}
        </nav>
      </div>
    </section>
  );
}
