"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUp, Lock, Music, Snowflake, VolumeX } from "lucide-react";
import { EVENT_CONFIG, formatGuestSlugToName } from "@/config/event";
import { assetPath } from "@/lib/assets";
import { extractPublicWishes, listRsvpRecords } from "@/lib/client-rsvp";
import type { PublicWish } from "@/lib/types";
import { AmbientMusic } from "./AmbientMusic";
import { LetterpressChapter } from "./LetterpressChapter";
import { MobileConciergeDock } from "./MobileConciergeDock";
import { RsvpForm } from "./RsvpForm";
import { ScrollCurtainOpening } from "./ScrollCurtainOpening";
import {
  AmbientParallaxBackdrop,
  ParallaxPhotoBand,
  ScrollProgressThread,
} from "./ScrollDepthLayers";
import {
  ScrollDrawnDivider,
  ScrollDrawnStarCrest,
} from "./ScrollDrawnGraphic";
import { SmoothScrollProvider } from "./SmoothScrollProvider";
import { SnowfallCanvas } from "./SnowfallCanvas";
import { StickyShowcaseDeck } from "./StickyShowcaseDeck";
import { WishesWall } from "./WishesWall";

export function InvitationExperience() {
  const [guestName, setGuestName] = useState<string | undefined>(undefined);
  const [snowEnabled, setSnowEnabled] = useState(true);
  const [musicEnabled, setMusicEnabled] = useState(false);
  const [wishes, setWishes] = useState<PublicWish[]>([]);
  const [totalAttending, setTotalAttending] = useState(0);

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

  return (
    <div className="relative min-h-screen">
      <SmoothScrollProvider />
      <ScrollProgressThread />
      <AmbientParallaxBackdrop />
      <SnowfallCanvas enabled={snowEnabled} />
      <AmbientMusic playing={musicEnabled} />

      {/* Ultra-Slim Translucent Top Header */}
      <header className="fixed top-0 right-0 left-0 z-40 border-b border-[#d6b267]/15 bg-[#040f0a]/65 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2.5 sm:px-6 sm:py-3">
          <div className="flex items-center gap-2.5">
            <span className="font-serif-display text-base font-semibold tracking-wider text-[#f6e4bc] sm:text-lg">
              ✦ Christmas 2026
            </span>
            {guestName && (
              <span className="hidden rounded-full border border-[#d6b267]/35 bg-[#0d2a1d]/75 px-3 py-0.5 text-[11px] font-medium text-[#ebdab2] md:inline-flex">
                For {guestName}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <a
              href="#rsvp"
              className="inline-flex min-h-[34px] items-center rounded-full border border-[#ebd197]/55 bg-[#d6b267]/20 px-3.5 py-1 text-[11px] font-semibold tracking-[0.14em] text-[#faecc8] uppercase transition hover:bg-[#d6b267]/35"
            >
              RSVP
            </a>

            <button
              type="button"
              onClick={() => setSnowEnabled((v) => !v)}
              title={snowEnabled ? "Pause snowfall" : "Enable snowfall"}
              aria-label={snowEnabled ? "Pause snowfall" : "Enable snowfall"}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition sm:px-3 ${
                snowEnabled
                  ? "border-[#d6b267]/45 bg-[#123526]/90 text-[#f5e3ba]"
                  : "border-white/15 bg-white/5 text-[#a9bbb2]"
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
                  ? "border-[#ebd197]/65 bg-[#d6b267]/25 text-[#faecc8]"
                  : "border-white/15 bg-white/5 text-[#a9bbb2] hover:text-[#f5e3ba]"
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

      {/* Main Continuous Scroll Experience */}
      <main className="relative z-20">
        {/* ACT I: Scroll-Scrubbed Velvet Curtains, Hanging Ornaments & Conservatory Arch Bloom */}
        <ScrollCurtainOpening guestName={guestName} />

        <ScrollDrawnDivider />

        {/* ACT II: 3D Perspective Scroll-Tilted Cotton Letterpress Card & Live Countdown */}
        <LetterpressChapter guestName={guestName} />

        <ScrollDrawnDivider />

        {/* ACT III: Sticky Stacking Photographic Chapters (Feast, Attire Swatches, Evening Schedule) */}
        <StickyShowcaseDeck />

        {/* ACT IV: Fireside Parallax RSVP Atelier */}
        <ParallaxPhotoBand
          imageSrc={assetPath("/images/fireplace-lounge.jpg")}
          imageAlt="Cozy stone fireplace lounge decorated with evergreen garland and mulled wine"
          minHeightClass="min-h-[720px]"
        >
          <ScrollDrawnStarCrest variant="dark" className="mb-3" />
          <div className="mx-auto mb-7 max-w-xl text-center">
            <p className="text-[11px] font-semibold tracking-[0.28em] text-[#f3dfb0] uppercase">
              By the Fire
            </p>
            <h2 className="font-serif-display mt-1.5 text-3xl font-medium text-[#fcf9f2] drop-shadow-[0_4px_18px_rgba(0,0,0,0.75)] sm:text-5xl">
              Will You Join Us?
            </h2>
          </div>
          <RsvpForm
            defaultGuestName={guestName}
            onSubmitted={refreshWishes}
          />
        </ParallaxPhotoBand>

        {/* ACT V: Fireside Holiday Guestbook */}
        <WishesWall wishes={wishes} totalAttending={totalAttending} />

        {/* Editorial Footer (extra bottom padding on mobile for Liquid Glass Dock) */}
        <footer className="relative z-20 mx-auto max-w-5xl px-4 pb-28 sm:px-6 md:pb-14">
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#d6b267]/20 pt-7 text-xs text-[#9fb5aa]">
            <p>
              <span className="font-serif-display text-sm text-[#ebd197]">
                ✦ {EVENT_CONFIG.title}
              </span>{" "}
              • Hosted by {EVENT_CONFIG.hosts}
            </p>
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="inline-flex items-center gap-1.5 transition hover:text-[#f5e3ba]"
              >
                <ArrowUp className="h-3.5 w-3.5" />
                Replay Curtain Reveal
              </button>
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 transition hover:text-[#f5e3ba]"
              >
                <Lock className="h-3.5 w-3.5" />
                Host Dashboard
              </Link>
            </div>
          </div>
        </footer>
      </main>

      {/* WhatsApp-Native Liquid Glass Floating Mobile Dock */}
      <MobileConciergeDock
        musicEnabled={musicEnabled}
        onToggleMusic={() => setMusicEnabled((v) => !v)}
      />
    </div>
  );
}
