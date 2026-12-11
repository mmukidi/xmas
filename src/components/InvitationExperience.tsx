"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUp,
  Lock,
  Music,
  Snowflake,
  Sparkles,
  VolumeX,
} from "lucide-react";
import { EVENT_CONFIG, formatGuestSlugToName } from "@/config/event";
import { assetPath } from "@/lib/assets";
import { extractPublicWishes, listRsvpRecords } from "@/lib/client-rsvp";
import type { PublicWish } from "@/lib/types";
import { AmbientMusic } from "./AmbientMusic";
import { ChristmasStarGraphic } from "./ChristmasStarGraphic";
import { FestiveFireworksCanvas } from "./FestiveFireworksCanvas";
import { MobileConciergeDock } from "./MobileConciergeDock";
import { PinnedTheaterStage } from "./PinnedTheaterStage";
import { RsvpForm } from "./RsvpForm";
import {
  AmbientParallaxBackdrop,
  ParallaxPhotoBand,
  ScrollProgressThread,
} from "./ScrollDepthLayers";
import { SmoothScrollProvider } from "./SmoothScrollProvider";
import { SnowfallCanvas } from "./SnowfallCanvas";
import { WishesWall } from "./WishesWall";

export function InvitationExperience() {
  const [guestName, setGuestName] = useState<string | undefined>(undefined);
  const [snowEnabled, setSnowEnabled] = useState(true);
  const [fireworksEnabled, setFireworksEnabled] = useState(true);
  const [fireworksBurst, setFireworksBurst] = useState(0);
  const [musicEnabled, setMusicEnabled] = useState(false);
  const [wishes, setWishes] = useState<PublicWish[]>([]);
  const [totalAttending, setTotalAttending] = useState(0);

  const triggerFireworksBurst = useCallback(() => {
    setFireworksBurst((n) => n + 1);
  }, []);

  const refreshWishes = useCallback(async () => {
    try {
      const records = await listRsvpRecords();
      setWishes(extractPublicWishes(records));
      setTotalAttending(
        records
          .filter((r) => r.status === "attending")
          .reduce((sum, r) => sum + r.guestsCount, 0)
      );
    } catch {
      // Keep current wishes on transient failure
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const toParam = params.get("to") || params.get("guest");
    if (toParam) {
      const formatted = formatGuestSlugToName(toParam);
      if (formatted) {
        setGuestName(formatted);
        document.title = `For ${formatted} — ${EVENT_CONFIG.title}`;
      }
    }
    refreshWishes();
  }, [refreshWishes]);

  const handleRsvpSubmitted = useCallback(() => {
    triggerFireworksBurst();
    refreshWishes();
  }, [triggerFireworksBurst, refreshWishes]);

  return (
    <div className="relative min-h-screen">
      <SmoothScrollProvider />
      <ScrollProgressThread />
      <AmbientParallaxBackdrop />
      <SnowfallCanvas enabled={snowEnabled} />
      <FestiveFireworksCanvas
        enabled={fireworksEnabled}
        burstTrigger={fireworksBurst}
      />
      <AmbientMusic playing={musicEnabled} />

      {/* Royal Crimson Translucent Top Header */}
      <header className="fixed top-0 right-0 left-0 z-40 border-b border-[#ebd197]/18 bg-[#160307]/72 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-3.5 py-2.5 sm:px-6 sm:py-3">
          <div className="flex items-center gap-2.5">
            <span className="font-serif-display text-base font-semibold tracking-wider text-[#faecc8] sm:text-lg">
              ✦ Christmas 2026
            </span>
            {guestName && (
              <span className="hidden rounded-full border border-[#ebd197]/35 bg-[#460a16]/75 px-3 py-0.5 text-[11px] font-medium text-[#faecc8] md:inline-flex">
                For {guestName}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <a
              href="#rsvp"
              className="inline-flex min-h-[34px] items-center rounded-full border border-[#faecc8]/60 bg-[#7a1224]/80 px-3.5 py-1 text-[11px] font-semibold tracking-[0.14em] text-[#fff2ce] uppercase transition hover:bg-[#96172d]"
            >
              RSVP
            </a>

            <button
              type="button"
              onClick={() => setFireworksEnabled((v) => !v)}
              title={fireworksEnabled ? "Pause fireworks" : "Enable fireworks"}
              aria-label={
                fireworksEnabled ? "Pause fireworks" : "Enable fireworks"
              }
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition sm:px-3 ${
                fireworksEnabled
                  ? "border-[#ebd197]/50 bg-[#520c1a]/90 text-[#faecc8]"
                  : "border-white/15 bg-white/5 text-[#cfaeb4]"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Fireworks</span>
            </button>

            <button
              type="button"
              onClick={() => setSnowEnabled((v) => !v)}
              title={snowEnabled ? "Pause snowfall" : "Enable snowfall"}
              aria-label={snowEnabled ? "Pause snowfall" : "Enable snowfall"}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition sm:px-3 ${
                snowEnabled
                  ? "border-[#ebd197]/45 bg-[#460a16]/85 text-[#faecc8]"
                  : "border-white/15 bg-white/5 text-[#cfaeb4]"
              }`}
            >
              <Snowflake className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Snow</span>
            </button>

            <button
              type="button"
              onClick={() => setMusicEnabled((v) => !v)}
              title={
                musicEnabled
                  ? "Mute holiday music box"
                  : "Play holiday music box"
              }
              aria-label={
                musicEnabled
                  ? "Mute holiday music box"
                  : "Play holiday music box"
              }
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition sm:px-3 ${
                musicEnabled
                  ? "border-[#faecc8]/65 bg-[#8a1529]/85 text-[#fff4d4]"
                  : "border-white/15 bg-white/5 text-[#cfaeb4] hover:text-[#faecc8]"
              }`}
            >
              {musicEnabled ? (
                <Music className="h-3.5 w-3.5" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">
                {musicEnabled ? "Music On" : "Music"}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Experience */}
      <main className="relative z-20">
        {/* PINNED STILL-PAGE 5-ACT ROYAL CRIMSON THEATER */}
        <PinnedTheaterStage
          guestName={guestName}
          onCelebrate={triggerFireworksBurst}
        />

        {/* INTERACTIVE FIRESIDE ROYAL CRIMSON RSVP ATELIER */}
        <ParallaxPhotoBand
          imageSrc={assetPath("/images/fireplace-crimson.jpg")}
          imageAlt="Opulent crimson velvet Christmas Eve fireplace salon"
          minHeightClass="min-h-[720px]"
        >
          <ChristmasStarGraphic size="md" className="mb-2" />
          <div className="mx-auto mb-7 max-w-xl text-center">
            <p className="text-[11px] font-semibold tracking-[0.28em] text-[#faecc8] uppercase">
              ✦ By the Royal Hearth ✦
            </p>
            <h2 className="font-serif-display mt-1.5 text-3xl font-medium text-[#fffaf2] drop-shadow-[0_4px_18px_rgba(0,0,0,0.75)] sm:text-5xl">
              Will You Join Us?
            </h2>
          </div>
          <RsvpForm
            defaultGuestName={guestName}
            onSubmitted={handleRsvpSubmitted}
          />
        </ParallaxPhotoBand>

        {/* FIRESIDE HOLIDAY GUESTBOOK */}
        <WishesWall wishes={wishes} totalAttending={totalAttending} />

        {/* EDITORIAL FOOTER */}
        <footer className="relative z-20 mx-auto max-w-5xl px-4 pb-28 sm:px-6 md:pb-14">
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#ebd197]/22 pt-7 text-xs text-[#d6b6bc]">
            <p>
              <span className="font-serif-display text-sm text-[#faecc8]">
                ✦ {EVENT_CONFIG.title}
              </span>{" "}
              • Hosted by {EVENT_CONFIG.hosts}
            </p>
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="inline-flex items-center gap-1.5 transition hover:text-[#fff0c4]"
              >
                <ArrowUp className="h-3.5 w-3.5" />
                Replay Curtain Reveal
              </button>
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 transition hover:text-[#fff0c4]"
              >
                <Lock className="h-3.5 w-3.5" />
                Host Dashboard
              </Link>
            </div>
          </div>
        </footer>
      </main>

      {/* WhatsApp-Native Royal Crimson Liquid Glass Mobile Dock */}
      <MobileConciergeDock
        musicEnabled={musicEnabled}
        onToggleMusic={() => setMusicEnabled((v) => !v)}
      />
    </div>
  );
}
