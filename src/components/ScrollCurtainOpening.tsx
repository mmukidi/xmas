"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ChevronDown, ChevronsUp, Sparkles } from "lucide-react";
import { EVENT_CONFIG } from "@/config/event";
import { assetPath } from "@/lib/assets";

interface ScrollCurtainOpeningProps {
  guestName?: string;
}

/**
 * Theatrical 1:1 scroll-scrubbed opening stage:
 * Driven by a deterministic rect-based MotionValue + spring so it works 100% reliably
 * across Lenis, Chrome, iOS Safari, and WhatsApp in-app browsers with zero overlap.
 */
export function ScrollCurtainOpening({ guestName }: ScrollCurtainOpeningProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const rawProgress = useMotionValue(0);
  const progress = useSpring(rawProgress, {
    stiffness: 240,
    damping: 32,
    mass: 0.3,
  });
  const [coverDismissed, setCoverDismissed] = useState(false);

  useEffect(() => {
    const update = () => {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const next = Math.min(1, Math.max(0, -rect.top / scrollable));
      rawProgress.set(next);
      setCoverDismissed(next > 0.32);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [rawProgress]);

  // 1. Cover text, ribbon & wax seal cleanly vanish before Act I appears (0 -> 0.26)
  const coverOpacity = useTransform(progress, [0, 0.22], [1, 0]);
  const coverY = useTransform(progress, [0, 0.24], [0, -32]);
  const coverScale = useTransform(progress, [0, 0.24], [1, 0.94]);

  const sealRotate = useTransform(progress, [0, 0.26], [0, 110]);
  const sealScale = useTransform(progress, [0, 0.12, 0.26], [1, 1.2, 0.3]);
  const sealOpacity = useTransform(progress, [0, 0.14, 0.26], [1, 0.95, 0]);
  const ribbonOpacity = useTransform(progress, [0.02, 0.2], [0.95, 0]);

  // 2. Twin velvet curtains part completely off-screen (0.08 -> 0.62)
  const leftCurtainX = useTransform(progress, [0.08, 0.62], ["0%", "-108%"]);
  const rightCurtainX = useTransform(progress, [0.08, 0.62], ["0%", "108%"]);

  // 3. Foreground hanging golden ornaments sweep dramatically outward
  const leftOrnamentX = useTransform(progress, [0.06, 0.68], [0, -130]);
  const leftOrnamentY = useTransform(progress, [0.06, 0.68], [0, -160]);
  const leftOrnamentRotate = useTransform(progress, [0.06, 0.68], [0, -24]);

  const rightOrnamentX = useTransform(progress, [0.06, 0.68], [0, 130]);
  const rightOrnamentY = useTransform(progress, [0.06, 0.68], [0, -160]);
  const rightOrnamentRotate = useTransform(progress, [0.06, 0.68], [0, 24]);

  // 4. Victorian Conservatory photograph blooms outward from golden arched window
  const photoScale = useTransform(progress, [0.04, 0.78, 1], [1.22, 1.04, 1.08]);
  const photoOpacity = useTransform(progress, [0.05, 0.55], [0.42, 1]);
  const archInset = useTransform(
    progress,
    [0.1, 0.62],
    [
      "inset(10% 10% 10% 10% round 180px 180px 24px 24px)",
      "inset(0% 0% 0% 0% round 0px)",
    ]
  );

  // 5. Revealed Act I hero masthead rises cleanly ONLY after cover has faded out (0.42 -> 0.78)
  const revealOpacity = useTransform(progress, [0.42, 0.74], [0, 1]);
  const revealY = useTransform(progress, [0.42, 0.78], [48, 0]);
  const revealScale = useTransform(progress, [0.42, 0.78], [0.95, 1]);
  const crestPath = useTransform(progress, [0.46, 0.85], [0, 1]);

  const handleAutoUnwrap = () => {
    const el = trackRef.current;
    if (!el) return;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    // Land cleanly at 88% progress where curtains are fully gone & Act I masthead is crisp
    const targetY = el.offsetTop + scrollable * 0.88;
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  return (
    <section ref={trackRef} className="relative h-[225vh]">
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        {/* LAYER 0: Full-Bleed Victorian Glass Conservatory Photo Blooming Open */}
        <motion.div
          style={{ clipPath: archInset }}
          className="absolute inset-0 h-full w-full overflow-hidden"
        >
          <motion.img
            src={assetPath("/images/hero-conservatory.jpg")}
            alt="Candlelit Victorian Glass Conservatory in falling winter snow"
            style={{ scale: photoScale, opacity: photoOpacity }}
            className="h-full w-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#040f0a]/68 via-[#06160f]/30 to-[#040f0a]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-radial from-transparent via-[#040f0a]/15 to-[#040f0a]/75"
          />
        </motion.div>

        {/* LAYER 1: Revealed Editorial Hero Masthead (appears cleanly after curtains part) */}
        <motion.div
          style={{ opacity: revealOpacity, y: revealY, scale: revealScale }}
          className="relative z-10 flex h-full flex-col items-center justify-center px-5 pt-14 pb-20 text-center"
        >
          {/* Architectural Gold Double Frame */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-4 rounded-[26px] border border-[#ebd197]/30 sm:inset-8"
          />

          {/* Scroll-drawn mini gold star emblem */}
          <svg
            viewBox="0 0 64 64"
            fill="none"
            className="mb-3 h-11 w-11 sm:h-13 sm:w-13"
            aria-hidden="true"
          >
            <motion.path
              d="M32 4 L36 26 L58 32 L36 38 L32 60 L28 38 L6 32 L28 26 Z"
              stroke="#f3dfb0"
              strokeWidth="1.6"
              style={{ pathLength: crestPath }}
            />
            <motion.circle
              cx="32"
              cy="32"
              r="21"
              stroke="#d6b267"
              strokeOpacity="0.55"
              strokeWidth="1"
              style={{ pathLength: crestPath }}
            />
          </svg>

          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#ebd197]/50 bg-[#061710]/72 px-4 py-1.5 text-[10px] font-semibold tracking-[0.28em] text-[#f6e4bc] uppercase backdrop-blur-md sm:text-[11px]">
            <Sparkles className="h-3 w-3 text-[#ebd197]" />
            {guestName ? `Curated For ${guestName}` : "Christmas Eve • 2026"}
            <Sparkles className="h-3 w-3 text-[#ebd197]" />
          </p>

          <h1 className="font-serif-display max-w-3xl text-4xl leading-[1.04] font-medium tracking-tight text-[#fcf9f2] drop-shadow-[0_10px_32px_rgba(0,0,0,0.9)] sm:text-7xl">
            {EVENT_CONFIG.title}
          </h1>

          <p className="mt-3.5 max-w-lg font-serif-display text-lg text-[#f5e3ba] italic drop-shadow-[0_4px_16px_rgba(0,0,0,0.85)] sm:text-2xl">
            {EVENT_CONFIG.subtitle}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 rounded-2xl border border-[#ebd197]/35 bg-[#05150e]/65 px-5 py-3 text-[11px] font-semibold tracking-[0.2em] text-[#faecc8] uppercase backdrop-blur-md sm:rounded-full sm:px-6">
            <span>{EVENT_CONFIG.dateDisplay}</span>
            <span className="text-[#d6b267]">✦</span>
            <span>{EVENT_CONFIG.venue.name}</span>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#letter"
              className="inline-flex items-center gap-2 rounded-full border border-[#ebd197]/60 bg-[#0a2117]/80 px-6 py-3 text-xs font-semibold tracking-[0.18em] text-[#faecc8] uppercase backdrop-blur-md transition hover:bg-[#143a29]"
            >
              Read Letter
              <ChevronDown className="h-4 w-4" />
            </a>
            <a
              href="#rsvp"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#c79d4b] via-[#f2dc9f] to-[#cfa352] px-7 py-3 text-xs font-bold tracking-[0.18em] text-[#071811] uppercase shadow-[0_14px_34px_-8px_rgba(235,209,151,0.65)] transition hover:brightness-105 active:scale-[0.98]"
            >
              RSVP Now
            </a>
          </div>
        </motion.div>

        {/* LAYER 2: Twin Velvet Emerald & Gold Filigree Parting Curtains */}
        <motion.div
          style={{ x: leftCurtainX }}
          aria-hidden="true"
          className="velvet-curtain-left pointer-events-none absolute inset-y-0 left-0 z-20 w-1/2 border-r-2 border-[#ebd197]/55 shadow-[12px_0_45px_rgba(0,0,0,0.85)]"
        >
          <div className="absolute inset-y-6 right-3 left-4 rounded-l-2xl border border-[#d6b267]/25 sm:inset-y-10 sm:right-5 sm:left-8" />
          <svg
            viewBox="0 0 200 400"
            fill="none"
            className="absolute top-1/2 right-4 h-72 w-36 -translate-y-1/2 opacity-35 sm:h-96 sm:w-48"
          >
            <path
              d="M196 20 C120 20 60 85 60 200 C60 315 120 380 196 380"
              stroke="#ebd197"
              strokeWidth="1.2"
            />
            <path
              d="M196 55 C140 55 95 110 95 200 C95 290 140 345 196 345"
              stroke="#d6b267"
              strokeWidth="0.9"
              strokeDasharray="4 6"
            />
          </svg>
        </motion.div>

        <motion.div
          style={{ x: rightCurtainX }}
          aria-hidden="true"
          className="velvet-curtain-right pointer-events-none absolute inset-y-0 right-0 z-20 w-1/2 border-l-2 border-[#ebd197]/55 shadow-[-12px_0_45px_rgba(0,0,0,0.85)]"
        >
          <div className="absolute inset-y-6 right-4 left-3 rounded-r-2xl border border-[#d6b267]/25 sm:inset-y-10 sm:right-8 sm:left-5" />
          <svg
            viewBox="0 0 200 400"
            fill="none"
            className="absolute top-1/2 left-4 h-72 w-36 -translate-y-1/2 opacity-35 sm:h-96 sm:w-48"
          >
            <path
              d="M4 20 C80 20 140 85 140 200 C140 315 80 380 4 380"
              stroke="#ebd197"
              strokeWidth="1.2"
            />
            <path
              d="M4 55 C60 55 105 110 105 200 C105 290 60 345 4 345"
              stroke="#d6b267"
              strokeWidth="0.9"
              strokeDasharray="4 6"
            />
          </svg>
        </motion.div>

        {/* Crimson Silk Ribbon Seam */}
        <motion.div
          style={{
            opacity: ribbonOpacity,
            visibility: coverDismissed ? "hidden" : "visible",
          }}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-1/2 z-20 w-3.5 -translate-x-1/2 border-x border-[#ebd197]/45 bg-gradient-to-b from-[#5c1018] via-[#96232e] to-[#5c1018] shadow-xl"
        />

        {/* LAYER 3: Foreground Hanging Golden Ornaments (fast parallax sweep outward) */}
        <motion.svg
          style={{
            x: leftOrnamentX,
            y: leftOrnamentY,
            rotate: leftOrnamentRotate,
          }}
          viewBox="0 0 140 220"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-2 z-30 h-40 w-24 sm:left-8 sm:h-56 sm:w-36"
        >
          <line x1="48" y1="0" x2="48" y2="112" stroke="#ebd197" strokeWidth="1.2" />
          <rect x="40" y="110" width="16" height="9" rx="2" fill="#d6b267" />
          <circle cx="48" cy="146" r="28" fill="url(#goldBall)" stroke="#f6e4bc" strokeWidth="1.2" />
          <path d="M48 118 C36 132 36 160 48 174 M48 118 C60 132 60 160 48 174" stroke="#8f6b25" strokeOpacity="0.45" strokeWidth="1" />
          <line x1="102" y1="0" x2="102" y2="74" stroke="#d6b267" strokeOpacity="0.8" strokeWidth="1" />
          <circle cx="102" cy="96" r="18" fill="url(#crimsonBall)" stroke="#ebd197" strokeWidth="1" />
          <defs>
            <radialGradient id="goldBall" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#fff3d2" />
              <stop offset="45%" stopColor="#d6b267" />
              <stop offset="100%" stopColor="#6e4f16" />
            </radialGradient>
            <radialGradient id="crimsonBall" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#d94e5a" />
              <stop offset="50%" stopColor="#8c1f29" />
              <stop offset="100%" stopColor="#42090f" />
            </radialGradient>
          </defs>
        </motion.svg>

        <motion.svg
          style={{
            x: rightOrnamentX,
            y: rightOrnamentY,
            rotate: rightOrnamentRotate,
          }}
          viewBox="0 0 140 220"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-2 z-30 h-40 w-24 sm:right-8 sm:h-56 sm:w-36"
        >
          <line x1="92" y1="0" x2="92" y2="112" stroke="#ebd197" strokeWidth="1.2" />
          <rect x="84" y="110" width="16" height="9" rx="2" fill="#d6b267" />
          <circle cx="92" cy="146" r="28" fill="url(#goldBallR)" stroke="#f6e4bc" strokeWidth="1.2" />
          <path d="M92 118 C80 132 80 160 92 174 M92 118 C104 132 104 160 92 174" stroke="#8f6b25" strokeOpacity="0.45" strokeWidth="1" />
          <line x1="38" y1="0" x2="38" y2="74" stroke="#d6b267" strokeOpacity="0.8" strokeWidth="1" />
          <circle cx="38" cy="96" r="18" fill="url(#crimsonBallR)" stroke="#ebd197" strokeWidth="1" />
          <defs>
            <radialGradient id="goldBallR" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#fff3d2" />
              <stop offset="45%" stopColor="#d6b267" />
              <stop offset="100%" stopColor="#6e4f16" />
            </radialGradient>
            <radialGradient id="crimsonBallR" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#d94e5a" />
              <stop offset="50%" stopColor="#8c1f29" />
              <stop offset="100%" stopColor="#42090f" />
            </radialGradient>
          </defs>
        </motion.svg>

        {/* LAYER 4: Instant Zero-Scroll Luxury Cover Content & Interactive Wax Seal */}
        <motion.div
          style={{
            opacity: coverOpacity,
            y: coverY,
            scale: coverScale,
            visibility: coverDismissed ? "hidden" : "visible",
          }}
          className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-between px-5 pt-20 pb-10 text-center sm:pt-24 sm:pb-12"
        >
          {/* Top Who / What (Instant 5-Second WhatsApp Hook) */}
          <div className="max-w-md">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#ebd197]/40 bg-[#061811]/85 px-4 py-1 text-[10px] font-semibold tracking-[0.28em] text-[#f5e3ba] uppercase shadow-lg backdrop-blur-md">
              <Sparkles className="h-3 w-3 text-[#ebd197]" />
              You Are Cordially Invited
            </p>
            <h2 className="font-serif-display mt-3 text-4xl leading-tight font-medium text-[#fcf9f2] drop-shadow-[0_6px_22px_rgba(0,0,0,0.85)] sm:text-6xl">
              {guestName ? (
                <>
                  For <span className="gold-shimmer italic">{guestName}</span>
                </>
              ) : (
                <span className="gold-shimmer">Season&apos;s Greetings</span>
              )}
            </h2>
            <p className="mt-1.5 text-xs font-medium tracking-wider text-[#d9e4de] sm:text-sm">
              {EVENT_CONFIG.title} • Hosted by {EVENT_CONFIG.hosts}
            </p>
          </div>

          {/* Center Tactile Crimson & Gold Wax Seal */}
          <motion.button
            type="button"
            onClick={handleAutoUnwrap}
            style={{
              rotate: sealRotate,
              scale: sealScale,
              opacity: sealOpacity,
            }}
            aria-label="Open Christmas invitation curtains"
            className={`wax-seal relative flex h-24 w-24 cursor-pointer flex-col items-center justify-center rounded-full border-2 border-[#f6e4bc]/80 text-[#faecc8] transition hover:scale-105 active:scale-95 sm:h-28 sm:w-28 ${
              coverDismissed ? "pointer-events-none" : "pointer-events-auto"
            }`}
          >
            <motion.span
              animate={{ rotate: 360 }}
              transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
              aria-hidden="true"
              className="pointer-events-none absolute -inset-3 rounded-full border border-dashed border-[#ebd197]/55"
            />
            <div className="flex h-18 w-18 flex-col items-center justify-center rounded-full border border-[#f6e4bc]/50 sm:h-21 sm:w-21">
              <span className="font-serif-display text-2xl font-semibold text-[#faecc8]">
                ✦
              </span>
              <span className="text-[9px] font-bold tracking-[0.26em] text-[#faecc8] uppercase">
                Open
              </span>
            </div>
          </motion.button>

          {/* Bottom When/Where + Swipe Up / Tap Cues */}
          <div
            className={`flex flex-col items-center gap-3 ${
              coverDismissed ? "pointer-events-none" : "pointer-events-auto"
            }`}
          >
            <p className="rounded-full border border-[#d6b267]/35 bg-[#061811]/85 px-4 py-1.5 text-[11px] font-semibold tracking-[0.18em] text-[#f3dfb0] uppercase backdrop-blur-md">
              {EVENT_CONFIG.dateDisplay} • {EVENT_CONFIG.venue.name}
            </p>

            <button
              type="button"
              onClick={handleAutoUnwrap}
              className="inline-flex items-center gap-2 rounded-full border border-[#ebd197]/55 bg-[#d6b267]/18 px-6 py-2.5 text-xs font-semibold tracking-[0.16em] text-[#faecc8] uppercase backdrop-blur-md transition hover:bg-[#d6b267]/30"
            >
              <motion.span
                animate={{ y: [0, -4, 0] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
              >
                <ChevronsUp className="h-4 w-4 text-[#ebd197]" />
              </motion.span>
              Scroll or Tap Seal to Unwrap
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
