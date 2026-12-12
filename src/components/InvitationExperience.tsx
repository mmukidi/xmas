"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MapPin, Sparkles, Volume2, VolumeX } from "lucide-react";
import { EVENT_CONFIG, formatGuestSlugToName } from "@/config/event";
import { logInviteVisit } from "@/lib/client-rsvp";
import { AmbientMusic, type AmbientMusicHandle } from "./AmbientMusic";
import { FestiveFireworksCanvas } from "./FestiveFireworksCanvas";
import { MobileConciergeDock } from "./MobileConciergeDock";
import { PinnedTheaterStage } from "./PinnedTheaterStage";
import { ScrollProgressThread } from "./ScrollDepthLayers";
import { SmoothScrollProvider } from "./SmoothScrollProvider";
import { SparkleTrailCanvas } from "./SparkleTrailCanvas";
import { StarlightParticlesCanvas } from "./StarlightParticlesCanvas";

export function InvitationExperience() {
  const [guestName, setGuestName] = useState<string | undefined>(undefined);
  const [fireworksEnabled, setFireworksEnabled] = useState(true);
  const [fireworksBurst, setFireworksBurst] = useState(0);
  const [musicEnabled, setMusicEnabled] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [jumpToRsvpSignal, setJumpToRsvpSignal] = useState(0);
  const musicRef = useRef<AmbientMusicHandle | null>(null);

  const triggerCelebration = useCallback(() => {
    setFireworksEnabled(true);
    setFireworksBurst((n) => n + 1);
  }, []);

  const handleJumpToRsvp = useCallback(() => {
    setJumpToRsvpSignal((n) => n + 1);
  }, []);

  const handleToggleMusic = useCallback(() => {
    setAutoplayBlocked(false);
    musicRef.current?.toggle();
  }, []);

  const handleStartMusicOnDoor = useCallback(() => {
    setAutoplayBlocked(false);
    musicRef.current?.startIfNotMuted();
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const toParam = params.get("to") || params.get("guest");
    let formatted: string | undefined;
    if (toParam) {
      const cleaned = formatGuestSlugToName(toParam);
      if (cleaned) {
        formatted = cleaned;
        setGuestName(cleaned);
        document.title = `For ${cleaned} — ${EVENT_CONFIG.title}`;
      }
    }
    logInviteVisit(formatted);
  }, []);

  return (
    <div className="relative min-h-screen">
      <SmoothScrollProvider />
      <ScrollProgressThread />

      {/* Background Ambient Layers (Strictly BEHIND Manu & Minu's faces!) */}
      <StarlightParticlesCanvas enabled={true} />
      <FestiveFireworksCanvas
        enabled={fireworksEnabled}
        burstTrigger={fireworksBurst}
      />
      <SparkleTrailCanvas />
      <AmbientMusic
        ref={musicRef}
        onPlayingChange={setMusicEnabled}
        onAutoplayBlockedChange={setAutoplayBlocked}
      />

      {/* Top Header Bar — Luminous Christmas Red to Pine Green Liquid Glass */}
      <header className="fixed top-0 right-0 left-0 z-40 border-b border-white/22 bg-gradient-to-r from-[#9e0e16]/76 via-[#bc121d]/70 to-[#0e422b]/76 backdrop-blur-2xl backdrop-saturate-185">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3.5 py-2 sm:px-6 sm:py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="truncate font-serif-display text-base font-bold tracking-wide text-[#fff2cc] sm:text-lg">
              ✦ {guestName ? `For ${guestName}` : EVENT_CONFIG.title}
            </span>
            {/* Desktop Always-Visible Sticky Party Details Pill */}
            <a
              href={EVENT_CONFIG.venue.googleMapsUrl}
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-1.5 rounded-full border border-[#f3d78e]/45 bg-[#134a31]/90 px-3 py-1 text-xs font-bold text-[#fff2cc] transition hover:bg-[#196140] lg:inline-flex"
            >
              <MapPin className="h-3.5 w-3.5 text-[#f3d78e]" />
              {EVENT_CONFIG.shortDatePill}
            </a>
          </div>

          <div className="relative flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={handleJumpToRsvp}
              className="inline-flex min-h-[34px] items-center rounded-full bg-gradient-to-r from-[#c69638] via-[#fff0be] to-[#d6ad52] px-3.5 py-1 text-xs font-extrabold tracking-wider text-[#2b050b] uppercase shadow-sm transition hover:brightness-105"
            >
              RSVP
            </button>

            <button
              type="button"
              onClick={() => setFireworksEnabled((v) => !v)}
              title={fireworksEnabled ? "Pause fireworks" : "Enable fireworks"}
              aria-label={
                fireworksEnabled ? "Pause fireworks" : "Enable fireworks"
              }
              className={`inline-flex min-h-[34px] items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold transition ${
                fireworksEnabled
                  ? "border-[#f3d78e]/65 bg-[#c4121d]/92 text-[#fff2cc]"
                  : "border-white/20 bg-white/10 text-white/75"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Fireworks</span>
            </button>

            <button
              type="button"
              data-music-toggle="true"
              onClick={handleToggleMusic}
              title={
                musicEnabled
                  ? "Mute background music"
                  : "Unmute background music"
              }
              aria-label={
                musicEnabled
                  ? "Mute background music"
                  : "Unmute background music"
              }
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold transition sm:px-3 ${
                musicEnabled
                  ? "border-[#fff2cc]/85 bg-[#134a31] text-[#fff2cc] shadow-sm"
                  : "border-[#f3d78e]/50 bg-[#134a31]/75 text-[#fff2cc] hover:bg-[#134a31]"
              }`}
            >
              {musicEnabled ? (
                <Volume2 className="h-4 w-4 animate-pulse" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
              <span>{musicEnabled ? "Mute" : "Unmute"}</span>
            </button>

            {/* Shown only if browser blocked initial autoplay until first tap */}
            <AnimatePresence>
              {autoplayBlocked && !musicEnabled && (
                <motion.button
                  type="button"
                  data-music-toggle="true"
                  onClick={handleToggleMusic}
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="absolute top-[74px] right-0 z-50 whitespace-nowrap rounded-full border border-[#f3d78e] bg-[#134a31] px-3 py-1 text-xs font-bold text-[#fff2cc] shadow-xl lg:top-11"
                >
                  🔊 Tap anywhere for music
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* Always-Visible Sticky Party Details Pill on Mobile & Tablet */}
      <div className="fixed top-[50px] left-1/2 z-35 -translate-x-1/2 lg:hidden">
        <a
          href={EVENT_CONFIG.venue.googleMapsUrl}
          target="_blank"
          rel="noreferrer"
          className="apple-glass-pill inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1 text-xs font-bold text-[#fff2cc]"
        >
          <MapPin className="h-3.5 w-3.5 text-[#f3d78e]" />
          {EVENT_CONFIG.shortDatePill}
        </a>
      </div>

      {/* Main Pinned Still-Page Experience (no wrapper z-index so z-[12..14] fireworks shine above backdrops & below cards) */}
      <main className="relative">
        <PinnedTheaterStage
          guestName={guestName}
          onYesCelebrate={triggerCelebration}
          onStartMusic={handleStartMusicOnDoor}
          jumpToRsvpSignal={jumpToRsvpSignal}
        />
      </main>

      {/* WhatsApp-Native Liquid Glass Floating Mobile Dock */}
      <MobileConciergeDock
        musicEnabled={musicEnabled}
        onToggleMusic={handleToggleMusic}
        onJumpToRsvp={handleJumpToRsvp}
      />
    </div>
  );
}
