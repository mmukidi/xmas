"use client";

import { BellRing, MapPin, Sparkles, Volume2, VolumeX } from "lucide-react";
import { EVENT_CONFIG } from "@/config/event";
import { downloadIcsFile } from "@/lib/calendar";

interface MobileConciergeDockProps {
  musicEnabled: boolean;
  onToggleMusic: () => void;
  onJumpToRsvp: () => void;
}

/**
 * WhatsApp-native Liquid Glass Floating Bottom Dock:
 * Keeps RSVP, Maps (104 Corapeake Way, Apex, NC), Save + Calendar Reminder,
 * and Christmas background music one thumb-tap away on mobile.
 */
export function MobileConciergeDock({
  musicEnabled,
  onToggleMusic,
  onJumpToRsvp,
}: MobileConciergeDockProps) {
  return (
    <nav
      aria-label="Quick invitation actions"
      className="fixed right-0 bottom-0 left-0 z-40 px-3 pt-1.5 pb-[max(0.65rem,env(safe-area-inset-bottom))] md:hidden"
    >
      <div className="liquid-dock mx-auto flex max-w-md items-center justify-between gap-1.5 rounded-full p-1.5">
        <button
          type="button"
          onClick={onJumpToRsvp}
          className="flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#c69638] via-[#fff0be] to-[#d6ad52] px-4 text-xs font-bold tracking-[0.14em] text-[#2b050b] uppercase shadow-md active:scale-95"
        >
          <Sparkles className="h-3.5 w-3.5" />
          RSVP
        </button>

        <a
          href={EVENT_CONFIG.venue.googleMapsUrl}
          target="_blank"
          rel="noreferrer"
          className="flex min-h-[42px] items-center justify-center gap-1 rounded-full px-3 text-[11px] font-semibold text-[#fff2cc] transition active:bg-white/10"
          aria-label="Open directions to 104 Corapeake Way, Apex, NC"
        >
          <MapPin className="h-4 w-4 text-[#f3d78e]" />
          <span>Maps</span>
        </a>

        <button
          type="button"
          onClick={downloadIcsFile}
          className="flex min-h-[42px] items-center justify-center gap-1 rounded-full px-3 text-[11px] font-semibold text-[#fff2cc] transition active:bg-white/10"
          aria-label="Save to calendar with reminders"
        >
          <BellRing className="h-4 w-4 text-[#f3d78e]" />
          <span>Save</span>
        </button>

        <button
          type="button"
          data-music-toggle="true"
          onClick={onToggleMusic}
          aria-label={
            musicEnabled
              ? "Mute background music"
              : "Unmute background music"
          }
          className={`flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full border transition active:scale-95 ${
            musicEnabled
              ? "border-[#fff2cc]/80 bg-[#134a31] text-[#fff2cc]"
              : "border-white/20 bg-white/10 text-[#f3d78e]"
          }`}
        >
          {musicEnabled ? (
            <Volume2 className="h-4 w-4 animate-pulse" />
          ) : (
            <VolumeX className="h-4 w-4" />
          )}
        </button>
      </div>
    </nav>
  );
}
