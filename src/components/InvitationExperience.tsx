"use client";

import { useCallback, useEffect, useState } from "react";
import { Music, Sparkles, VolumeX } from "lucide-react";
import { EVENT_CONFIG, formatGuestSlugToName } from "@/config/event";
import { logInviteVisit } from "@/lib/client-rsvp";
import { AmbientMusic } from "./AmbientMusic";
import { FestiveFireworksCanvas } from "./FestiveFireworksCanvas";
import { MobileConciergeDock } from "./MobileConciergeDock";
import { PinnedTheaterStage } from "./PinnedTheaterStage";
import { ScrollProgressThread } from "./ScrollDepthLayers";
import { SmoothScrollProvider } from "./SmoothScrollProvider";
import { StarlightParticlesCanvas } from "./StarlightParticlesCanvas";

export function InvitationExperience() {
  const [guestName, setGuestName] = useState<string | undefined>(undefined);
  const [fireworksEnabled, setFireworksEnabled] = useState(true);
  const [fireworksBurst, setFireworksBurst] = useState(0);
  const [musicEnabled, setMusicEnabled] = useState(false);
  const [jumpToRsvpSignal, setJumpToRsvpSignal] = useState(0);

  const triggerCelebration = useCallback(() => {
    setFireworksEnabled(true);
    setFireworksBurst((n) => n + 1);
  }, []);

  const handleJumpToRsvp = useCallback(() => {
    setJumpToRsvpSignal((n) => n + 1);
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
        document.title = `For ${cleaned} — Manu & Minu's Christmas Party`;
      }
    }
    logInviteVisit(formatted);
  }, []);

  return (
    <div className="relative min-h-screen">
      <SmoothScrollProvider />
      <ScrollProgressThread />
      <StarlightParticlesCanvas enabled={true} />
      <FestiveFireworksCanvas
        enabled={fireworksEnabled}
        burstTrigger={fireworksBurst}
      />
      <AmbientMusic playing={musicEnabled} />

      {/* Festive 60% Red + 30% Green + 10% Gold Top Header */}
      <header className="fixed top-0 right-0 left-0 z-40 border-b border-[#f3d78e]/25 bg-gradient-to-r from-[#4b0815]/90 via-[#5c0a19]/85 to-[#0e3825]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-3.5 py-2 sm:px-6 sm:py-2.5">
          <div className="flex items-center gap-2">
            <span className="font-serif-display text-base font-bold tracking-wide text-[#fff2cc] sm:text-lg">
              ✦ Manu &amp; Minu&apos;s Christmas
            </span>
            {guestName && (
              <span className="hidden rounded-full border border-[#f3d78e]/40 bg-[#134a31]/85 px-3 py-0.5 text-[11px] font-medium text-[#fff2cc] md:inline-flex">
                For {guestName}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={handleJumpToRsvp}
              className="inline-flex min-h-[34px] items-center rounded-full bg-gradient-to-r from-[#c69638] via-[#fff0be] to-[#d6ad52] px-3.5 py-1 text-[11px] font-bold tracking-[0.12em] text-[#2b050b] uppercase shadow-sm transition hover:brightness-105"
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
              className={`inline-flex min-h-[34px] items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition sm:px-3 ${
                fireworksEnabled
                  ? "border-[#f3d78e]/55 bg-[#7a0f22]/90 text-[#fff2cc]"
                  : "border-white/15 bg-white/5 text-[#dfb8bf]"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Fireworks</span>
            </button>

            <button
              type="button"
              onClick={() => setMusicEnabled((v) => !v)}
              title={
                musicEnabled
                  ? "Mute Jingle Bells piano"
                  : "Play Jingle Bells piano"
              }
              aria-label={
                musicEnabled
                  ? "Mute Jingle Bells piano"
                  : "Play Jingle Bells piano"
              }
              className={`inline-flex min-h-[34px] items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold transition sm:px-3 ${
                musicEnabled
                  ? "border-[#fff2cc]/75 bg-[#134a31] text-[#fff2cc] shadow-sm"
                  : "border-[#f3d78e]/40 bg-[#134a31]/65 text-[#fff2cc] hover:bg-[#134a31]"
              }`}
            >
              {musicEnabled ? (
                <Music className="h-3.5 w-3.5 animate-pulse" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">
                {musicEnabled ? "Jingle Bells On" : "Jingle Bells"}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Still-Page 4-Scene Experience — Ends Cleanly ON RSVP (Zero Scroll Past RSVP!) */}
      <main className="relative z-20">
        <PinnedTheaterStage
          guestName={guestName}
          onYesCelebrate={triggerCelebration}
          jumpToRsvpSignal={jumpToRsvpSignal}
        />
      </main>

      {/* WhatsApp-Native Liquid Glass Floating Mobile Dock */}
      <MobileConciergeDock
        musicEnabled={musicEnabled}
        onToggleMusic={() => setMusicEnabled((v) => !v)}
        onJumpToRsvp={handleJumpToRsvp}
      />
    </div>
  );
}
