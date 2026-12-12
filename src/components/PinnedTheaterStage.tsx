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

type SceneId = 0 | 1 | 2 | 3 | 4;

const SCENES: Array<{ id: SceneId; label: string }> = [
  { id: 0, label: "Doors" },
  { id: 1, label: "Welcome" },
  { id: 2, label: "Invite" },
  { id: 3, label: "Timetable" },
  { id: 4, label: "RSVP" },
];

// Enhanced 1080p video is already trimmed cleanly at 7.25s; loop smoothly through the grand hall & toast
const VIDEO_LOOP_END_SEC = 7.15;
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
 * Responsive Apple-Smooth Christmas Cinema Experience:
 * - Part 1 (Pinned Opening Theater): 3D split rustic barn doors swing open to reveal the
 *   GPU-sharpened high-contrast welcome video of Manu & Minu (full-bleed edge-to-edge on BOTH
 *   mobile and desktop with seamless bottom feather fade into Christmas Red & Pine Green!).
 * - Part 2 (Full-Height Zero-Trimming Flow): Invite, Timetable, and RSVP glide smoothly over the
 *   fixed cinema video as it seamlessly fades and blends into warm golden chandelier bokeh.
 *   Nothing is ever clipped or cut off on any phone screen!
 */
export function PinnedTheaterStage({
  guestName,
  onYesCelebrate,
  onStartMusic,
  jumpToRsvpSignal,
}: PinnedTheaterStageProps) {
  const openingTrackRef = useRef<HTMLDivElement | null>(null);
  const inviteRef = useRef<HTMLElement | null>(null);
  const timetableRef = useRef<HTMLElement | null>(null);
  const rsvpRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const doorMusicStartedRef = useRef(false);
  const videoPlayingRef = useRef(false);

  // 0..1 progress across the pinned Doors -> Welcome opening track
  const rawDoorProgress = useMotionValue(0);
  const doorProgress = useSpring(rawDoorProgress, {
    stiffness: 115,
    damping: 26,
    mass: 0.5,
  });

  // 0..1 scroll progress past Scene 1 Welcome -> smoothly fades & blends the fixed video into bokeh!
  const rawFadeProgress = useMotionValue(0);
  const fadeProgress = useSpring(rawFadeProgress, {
    stiffness: 95,
    damping: 24,
    mass: 0.55,
  });

  const [activeScene, setActiveScene] = useState<SceneId>(0);
  const [inviteRevealed, setInviteRevealed] = useState(false);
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

  const startVideoPlayback = useCallback((restartFromIntro = false) => {
    videoPlayingRef.current = true;
    const vid = videoRef.current;
    if (!vid) return;
    if (restartFromIntro) {
      try {
        vid.currentTime = 0;
      } catch {
        // ignore if metadata not yet ready
      }
    }
    if (vid.paused) {
      vid.play().catch(() => {});
    }
  }, []);

  const scrubVideoTo = useCallback((seconds: number) => {
    const vid = videoRef.current;
    if (!vid || vid.readyState < 1) return;
    if (!vid.paused) vid.pause();
    try {
      if (Math.abs(vid.currentTime - seconds) > 0.04) {
        vid.currentTime = seconds;
      }
    } catch {
      // ignore seek error
    }
  }, []);

  const handleVideoTimeUpdate = useCallback(
    (e: React.SyntheticEvent<HTMLVideoElement>) => {
      const vid = e.currentTarget;
      if (vid.currentTime >= VIDEO_LOOP_END_SEC) {
        vid.currentTime = VIDEO_LOOP_RESTART_SEC;
        if (vid.paused && videoPlayingRef.current) {
          vid.play().catch(() => {});
        }
      }
    },
    []
  );

  const scrollToScene = useCallback((scene: SceneId) => {
    if (scene === 0) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (scene === 1) {
      const el = openingTrackRef.current;
      if (!el) return;
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      window.scrollTo({
        top: el.offsetTop + scrollable * 0.85,
        behavior: "smooth",
      });
      return;
    }
    const target =
      scene === 2
        ? inviteRef.current
        : scene === 3
          ? timetableRef.current
          : rsvpRef.current;
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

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
    startVideoPlayback(true);
    scrollToScene(1);
  };

  const handleSkipDoors = () => {
    doorMusicStartedRef.current = true;
    onStartMusic();
    startVideoPlayback(true);
    scrollToScene(1);
  };

  useEffect(() => {
    if (jumpToRsvpSignal > 0) {
      scrollToScene(4);
    }
  }, [jumpToRsvpSignal, scrollToScene]);

  useEffect(() => {
    const update = () => {
      const vh = window.innerHeight || 800;
      const track = openingTrackRef.current;
      if (track) {
        const rect = track.getBoundingClientRect();
        const scrollable = Math.max(1, track.offsetHeight - vh);
        const dp = Math.min(1, Math.max(0, -rect.top / scrollable));
        rawDoorProgress.set(dp);

        // Smooth video fade & blend once user scrolls past the Welcome hero into Invite/Timetable/RSVP
        const pastOpening = Math.max(0, -rect.bottom + vh);
        const fade = Math.min(1, pastOpening / (vh * 0.85));
        rawFadeProgress.set(fade);

        // Start music softly once the doors open via scroll
        if (dp > 0.1 && !doorMusicStartedRef.current) {
          doorMusicStartedRef.current = true;
          onStartMusic();
        }

        if (dp <= 0.03) {
          videoPlayingRef.current = false;
          scrubVideoTo(0);
        } else if (dp < 0.36 && !videoPlayingRef.current) {
          const frac = (dp - 0.03) / (0.36 - 0.03);
          scrubVideoTo(Math.min(1.5, frac * 1.5));
        } else if (dp >= 0.36 && !videoPlayingRef.current) {
          startVideoPlayback(false);
        }

        // Determine active scene cleanly across the entire page
        const rsvpTop = rsvpRef.current?.getBoundingClientRect().top ?? 99999;
        const timeTop = timetableRef.current?.getBoundingClientRect().top ?? 99999;
        const invTop = inviteRef.current?.getBoundingClientRect().top ?? 99999;

        if (rsvpTop <= vh * 0.45) {
          setActiveScene(4);
        } else if (timeTop <= vh * 0.45) {
          setActiveScene(3);
        } else if (invTop <= vh * 0.5) {
          setActiveScene(2);
          setInviteRevealed(true);
        } else if (dp >= 0.42) {
          setActiveScene(1);
        } else {
          setActiveScene(0);
        }
      }
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [rawDoorProgress, rawFadeProgress, onStartMusic, scrubVideoTo, startVideoPlayback]);

  // --- FIXED CINEMA VIDEO BLEND & FADE AS USER SCROLLS DOWN ---
  const videoOpacity = useTransform(fadeProgress, [0, 0.55, 1], [1, 0.34, 0.16]);
  const videoScale = useTransform(fadeProgress, [0, 1], [1, 1.09]);
  const videoFilter = useTransform(
    fadeProgress,
    [0, 0.45, 1],
    ["blur(0px) contrast(1.06) saturate(1.08)", "blur(8px) contrast(1.02) saturate(1.04)", "blur(16px) contrast(1) saturate(1)"]
  );
  const auraOpacity = useTransform(fadeProgress, [0, 0.65, 1], [0.22, 0.88, 0.96]);

  // --- SCENE 0: 3D SPLIT RUSTIC CHRISTMAS BARN DOORS (0.00 -> 0.58 of opening track) ---
  const doorLeftRotY = useTransform(doorProgress, [0.04, 0.52], [0, -108]);
  const doorRightRotY = useTransform(doorProgress, [0.04, 0.52], [0, 108]);
  const doorsOpacity = useTransform(doorProgress, [0.42, 0.56], [1, 0]);
  const doorCoverOpacity = useTransform(doorProgress, [0, 0.28], [1, 0]);
  const knockerScale = useTransform(doorProgress, [0, 0.14, 0.3], [1, 1.16, 0.2]);
  const knockerRotate = useTransform(doorProgress, [0, 0.3], [0, 90]);
  const lightBeamOpacity = useTransform(doorProgress, [0, 0.24, 0.52], [0.45, 1, 0]);

  // --- SCENE 1: WELCOME HERO OVERLAY (0.38 -> 1.00 of opening track, fades gently as user scrolls to Invite) ---
  const welcomeInOpacity = useTransform(doorProgress, [0.36, 0.56], [0, 1]);
  const welcomeInY = useTransform(doorProgress, [0.36, 0.56], [28, 0]);
  const welcomeOutOpacity = useTransform(fadeProgress, [0, 0.45], [1, 0]);

  return (
    <div id="rsvp-stage" className="relative">
      {/* === FIXED LIVING CINEMA VIDEO BACKDROP (FULL-BLEED MOBILE + IMAX DESKTOP, BLENDS & FADES ON SCROLL!) === */}
      <div className="pointer-events-none fixed inset-0 z-[1] overflow-hidden bg-[#2c0406]">
        {/* Base Classic Christmas Red & Pine Green Velvet Canvas */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_90%_60%_at_50%_100%,rgba(198,20,30,0.68),transparent_70%),radial-gradient(ellipse_70%_55%_at_12%_88%,rgba(19,74,49,0.58),transparent_68%),radial-gradient(ellipse_70%_55%_at_88%_88%,rgba(19,74,49,0.52),transparent_68%),linear-gradient(180deg,#2c0406_0%,#63090f_52%,#2c0406_100%)]"
        />

        {/* Crisp GPU-Enhanced Full-Bleed Video Layer:
            - On Mobile: spans 100% edge-to-edge full width with optimal 36svh cinematic proportion so
              100% of Manu, Minu, champagne toast & titles fit with zero side clipping, feathering
              seamlessly top & bottom into the Christmas Red & Pine Green velvet!
            - On Desktop: fills 100% full-bleed viewport like IMAX! */}
        <motion.div
          style={{
            opacity: videoOpacity,
            scale: videoScale,
            filter: videoFilter,
          }}
          className="absolute inset-x-0 top-[106px] h-[36svh] origin-center md:inset-0 md:h-full [mask-image:linear-gradient(to_bottom,transparent_0%,black_13%,black_78%,transparent_100%)] md:[mask-image:none]"
        >
          <video
            ref={videoRef}
            src={welcomeVideoSrc}
            poster={assetPath("/images/manu-minu.jpg")}
            muted
            playsInline
            preload="auto"
            onTimeUpdate={handleVideoTimeUpdate}
            aria-label="Minu and Manu welcoming you to their Christmas celebration in a glowing holiday hall"
            className="h-full w-full object-cover object-center"
          />
          {/* Subtle cinema edge vignette on desktop so top/bottom text stays ultra-crisp */}
          <div className="hidden md:block md:absolute md:inset-0 md:bg-gradient-to-b md:from-[#3d0509]/42 md:via-transparent md:to-[#2c0406]/84" />
        </motion.div>

        {/* Scroll-Driven Luminous Christmas Red & Pine Green Blend Overlay (deepens as user scrolls into Invite/Timetable/RSVP) */}
        <motion.div
          style={{ opacity: auraOpacity }}
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_88%_60%_at_50%_8%,rgba(198,20,30,0.68),transparent_72%),radial-gradient(ellipse_68%_55%_at_12%_86%,rgba(18,76,49,0.66),transparent_68%),radial-gradient(ellipse_68%_55%_at_88%_82%,rgba(18,76,49,0.62),transparent_68%),linear-gradient(180deg,rgba(48,5,8,0.45)_0%,rgba(66,7,11,0.55)_50%,rgba(14,42,28,0.68)_100%)]"
        />
      </div>

      {/* Permanent Fixed Gold Hairline Frame & Pine Holly Corners */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-2 z-[15] rounded-[22px] border border-white/22 sm:inset-5 sm:rounded-[30px]"
      />
      <HollyCorner className="pointer-events-none fixed top-11 left-1 z-[15] h-14 w-14 opacity-90 sm:top-12 sm:left-3 sm:h-24 sm:w-24" />
      <HollyCorner className="pointer-events-none fixed top-11 right-1 z-[15] h-14 w-14 -scale-x-100 opacity-90 sm:top-12 sm:right-3 sm:h-24 sm:w-24" />

      {/* ========================================================================
          PART 1: PINNED 3D BARN DOOR OPENING -> FULL-BLEED CINEMA VIDEO WELCOME
         ======================================================================== */}
      <section ref={openingTrackRef} id="scene-doors" className="relative z-20 h-[185vh]">
        <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
          {/* SCENE 1: WELCOME HERO OVERLAY (Fades in cleanly as doors open, fades out cleanly as user scrolls to Invite) */}
          <motion.div
            style={{
              opacity: welcomeInOpacity,
              y: welcomeInY,
              visibility: activeScene >= 1 ? "visible" : "hidden",
            }}
            className="absolute inset-0 z-20"
          >
            <motion.div
              style={{ opacity: welcomeOutOpacity }}
              className={`flex h-full w-full flex-col items-center justify-between pr-10 pl-3.5 pt-[84px] pb-[78px] text-center sm:px-6 sm:pt-18 sm:pb-8 ${
                activeScene === 1 ? "pointer-events-auto" : "pointer-events-none"
              }`}
            >
              {/* Top Star & VIP Welcome Ribbon */}
              <div className="flex flex-col items-center">
                <ChristmasStarGraphic size="sm" className="mb-1 hidden sm:block" />
                {guestName ? (
                  <div className="rounded-full border border-[#f3d78e]/85 bg-gradient-to-r from-[#b8111b]/92 via-[#940c14]/90 to-[#134a31]/92 px-4 py-1 shadow-[0_12px_36px_rgba(0,0,0,0.6),0_0_24px_rgba(243,215,142,0.35)] backdrop-blur-xl sm:px-6 sm:py-1.5">
                    <p className="inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-[0.16em] text-[#fff2cc] uppercase sm:gap-2 sm:text-xs">
                      <Sparkles className="h-3.5 w-3.5 text-[#f3d78e]" />
                      Grand Welcome,{" "}
                      <span className="font-serif-display text-base font-bold tracking-normal text-white italic sm:text-lg">
                        {guestName}
                      </span>
                      <Sparkles className="h-3.5 w-3.5 text-[#f3d78e]" />
                    </p>
                  </div>
                ) : (
                  <p className="apple-glass-pill inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-[10px] font-bold tracking-[0.22em] text-[#fff2cc] uppercase sm:px-4 sm:text-[11px]">
                    <Sparkles className="h-3 w-3 text-[#f3d78e]" />
                    Welcome Into Our Home
                    <Sparkles className="h-3 w-3 text-[#f3d78e]" />
                  </p>
                )}
              </div>

              {/* Open Unobstructed Window Over the Full-Bleed Cinema Video! */}
              <div className="flex-1" aria-hidden="true" />

              {/* Compact Translucent Christmas-Red & Pine Liquid Glass Hero Card */}
              <div className="apple-glass-red w-full max-w-xl rounded-[24px] px-4 py-3 sm:rounded-[28px] sm:px-7 sm:py-4">
                <p className="text-[10px] font-bold tracking-[0.22em] text-[#fff2cc] uppercase sm:text-xs">
                  {guestName
                    ? `Minu & Manu Warmly Welcome ${guestName}`
                    : "Minu & Manu Invite You To"}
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
                    onClick={() => scrollToScene(2)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/35 bg-[#134a31]/92 px-4 py-1.5 text-xs font-bold tracking-wider text-white uppercase backdrop-blur-md transition hover:bg-[#196140] sm:min-h-[40px] sm:px-5"
                  >
                    Read Invite
                    <ChevronDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToScene(4)}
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
          </motion.div>

          {/* SCENE 0: 3D SPLIT RUSTIC CHRISTMAS BARN DOORS */}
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
        </div>
      </section>

      {/* ========================================================================
          PART 2: FULL-HEIGHT, ZERO-TRIMMING LIQUID GLASS SECTIONS OVER BLENDED VIDEO
         ======================================================================== */}

      {/* === SCENE 2: INVITE MESSAGE, 1 JOHN 4:7 SCRIPTURE, SMALL ICONS & COUNTDOWN === */}
      <section
        ref={inviteRef}
        id="scene-invite"
        className="relative z-20 flex min-h-[100svh] items-center justify-center pr-11 pl-3.5 pt-[92px] pb-14 sm:px-6 sm:py-24"
      >
        <motion.div
          initial={{ opacity: 0, y: 36, scale: 0.96 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: false, amount: 0.15 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-2xl"
        >
          <TiltCard>
            <div className="relative overflow-hidden rounded-[26px] border border-white/30 bg-gradient-to-b from-[#7a0a11]/78 via-[#4d070c]/78 to-[#0a2e1d]/80 px-4 py-6 text-white shadow-[0_28px_75px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,255,255,0.34)] backdrop-blur-2xl backdrop-saturate-185 [text-shadow:0_1px_8px_rgba(0,0,0,0.55)] sm:rounded-[32px] sm:px-9 sm:py-8">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2.5 rounded-[20px] border border-[#f3d78e]/32 sm:inset-3.5 sm:rounded-[25px]"
              />

              <div className="relative z-10 text-center">
                <ChristmasStarGraphic size="sm" className="mb-1" />
                <p className="text-[11px] font-extrabold tracking-[0.2em] text-[#fff2cc] uppercase sm:text-xs">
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
                  <span className="h-px w-14 bg-gradient-to-r from-transparent to-[#f3d78e]" />
                  <span className="font-serif-display text-base text-[#fff2cc]">✦</span>
                  <span className="h-px w-14 bg-gradient-to-l from-transparent to-[#f3d78e]" />
                </div>

                {/* Simple Family & Friends Christmas Scripture */}
                <blockquote className="mx-auto my-3 max-w-xl rounded-2xl border border-[#f3d78e]/50 bg-gradient-to-r from-[#b8111b]/80 via-[#7a0a11]/84 to-[#0e422b]/80 px-4 py-3 text-center shadow-inner">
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
                      active={inviteRevealed || activeScene >= 2}
                      delayBase={idx * 0.18}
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

                <div className="mt-4">
                  <p className="text-xs font-semibold tracking-wider text-[#f3d78e] uppercase">
                    {EVENT_CONFIG.closingLine}
                  </p>
                  <p className="font-serif-display text-2xl font-bold text-[#fff2cc] sm:text-3xl">
                    {EVENT_CONFIG.hosts}
                  </p>
                </div>

                {/* Live Countdown — 100% Visible, Never Trimmed! */}
                <div className="mt-4 rounded-2xl border border-[#f3d78e]/50 bg-gradient-to-r from-[#b8111b]/90 via-[#8f0c14]/90 to-[#134a31]/90 px-3 py-3 sm:px-5">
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
      </section>

      {/* === SCENE 3: SIMPLE TIMETABLE, SMALL ICONS, RED/GREEN DRESS CODE & MAPS === */}
      <section
        ref={timetableRef}
        id="scene-timetable"
        className="relative z-20 flex min-h-[100svh] items-center justify-center pr-11 pl-3.5 pt-[92px] pb-14 sm:px-6 sm:py-24 md:pr-20 xl:pr-6"
      >
        <motion.div
          initial={{ opacity: 0, y: 36, scale: 0.96 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: false, amount: 0.12 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-3xl"
        >
          <div className="mb-3 text-center">
            {guestName && (
              <p className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-[#f3d78e]/75 bg-gradient-to-r from-[#b8111b]/90 to-[#134a31]/90 px-4 py-1 text-[11px] font-extrabold tracking-[0.18em] text-[#fff2cc] uppercase shadow-md backdrop-blur-xl">
                <Sparkles className="h-3.5 w-3.5 text-[#f3d78e]" />
                Christmas Evening Planned For {guestName}
                <Sparkles className="h-3.5 w-3.5 text-[#f3d78e]" />
              </p>
            )}
            <p className="inline-flex items-center gap-1.5 rounded-full border border-white/28 bg-[#a80f18]/72 px-3.5 py-0.5 text-[11px] font-bold tracking-[0.2em] text-[#fff2cc] uppercase backdrop-blur-xl">
              ✦ Friday, Dec 25 • 3:00 PM – 11:00 PM ✦
            </p>
            <h2 className="font-serif-display mt-1 text-3xl font-bold text-white drop-shadow-md sm:text-5xl">
              {guestName ? (
                <>
                  Party Timetable For{" "}
                  <span className="gold-shimmer italic">{guestName}</span>
                </>
              ) : (
                "Party Timetable & Details"
              )}
            </h2>
          </div>

          <div className="relative rounded-[26px] border border-white/30 bg-[#082919]/78 p-4 text-white shadow-[0_28px_75px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.3)] backdrop-blur-2xl backdrop-saturate-185 [text-shadow:0_1px_8px_rgba(0,0,0,0.58)] sm:rounded-[32px] sm:p-6">
            {/* Compact Row of Small Food, Drinks, Games, Music, Dance & Party Icons */}
            <div className="mb-4 flex flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-white/18 bg-black/28 px-2.5 py-2 sm:gap-2 sm:px-3">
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

            {/* Clean Vertical Timetable */}
            <div className="relative">
              <div
                aria-hidden="true"
                className="absolute top-2 bottom-2 left-[9px] w-[2px] bg-gradient-to-b from-[#fff2cc] via-[#f3d78e] to-[#df1b27] shadow-[0_0_10px_rgba(255,242,204,0.8)]"
              />

              <div className="space-y-3.5 pl-7 sm:space-y-4 sm:pl-9">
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

            {/* Dress Code Highlight Card — 100% Visible, Never Trimmed! */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#f3d78e]/50 bg-gradient-to-r from-[#b8111b]/84 via-[#8a0c14]/84 to-[#124a30]/84 px-4 py-3">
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

            {/* Address, Maps & Calendar Save — 100% Visible! */}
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
        </motion.div>
      </section>

      {/* === SCENE 4: FINAL VIP RSVP SECTION + HOST ADMIN LINK (PAGE STOPS CLEANLY HERE!) === */}
      <section
        ref={rsvpRef}
        id="scene-rsvp"
        className="relative z-20 flex min-h-[100svh] flex-col items-center justify-center pr-11 pl-3.5 pt-[92px] pb-28 sm:px-6 sm:py-24"
      >
        <motion.div
          initial={{ opacity: 0, y: 36, scale: 0.96 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: false, amount: 0.12 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-xl"
        >
          <RsvpForm
            defaultGuestName={guestName}
            onYesCelebrate={onYesCelebrate}
          />
          <div className="apple-glass-pill mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white sm:text-sm">
            <span>Hosted by Minu &amp; Manu • Apex, NC</span>
            <button
              type="button"
              onClick={() => scrollToScene(0)}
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
        </motion.div>
      </section>

      {/* === UNIFIED SLEEK RIGHT-SIDE VERTICAL SCROLL RAIL (MOBILE + DESKTOP!) === */}
      <nav
        aria-label="Invitation scenes"
        className="fixed top-1/2 right-1.5 z-35 flex -translate-y-1/2 flex-col items-center gap-1.5 rounded-full border border-white/28 bg-[#8c0c14]/70 px-1.5 py-2.5 shadow-xl backdrop-blur-xl md:right-4 md:items-end md:gap-2.5 md:rounded-none md:border-0 md:bg-transparent md:p-0 md:shadow-none md:backdrop-blur-none"
      >
        {SCENES.map((scene) => {
          const isActive = activeScene === scene.id;
          return (
            <button
              key={scene.id}
              type="button"
              onClick={() => scrollToScene(scene.id)}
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
  );
}
