"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Calendar, MapPin, Music, Sparkles, VolumeX } from "lucide-react";
import { EVENT_CONFIG } from "@/config/event";
import { downloadIcsFile } from "@/lib/calendar";

interface MobileConciergeDockProps {
  musicEnabled: boolean;
  onToggleMusic: () => void;
}

/**
 * WhatsApp-native Liquid Glass Floating Bottom Dock:
 * Appears smoothly once the user starts scrolling so every key action
 * (RSVP, Directions, Add to Calendar, Music) is effortlessly reachable with one thumb.
 */
export function MobileConciergeDock({
  musicEnabled,
  onToggleMusic,
}: MobileConciergeDockProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 260);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.nav
          aria-label="Quick invitation actions"
          initial={{ y: 90, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 90, opacity: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 28 }}
          className="fixed right-0 bottom-0 left-0 z-40 px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden"
        >
          <div className="liquid-dock mx-auto flex max-w-md items-center justify-between gap-1.5 rounded-full p-1.5">
            <a
              href="#rsvp"
              className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#c79d4b] via-[#f2dc9f] to-[#cfa352] px-4 text-xs font-bold tracking-[0.14em] text-[#071811] uppercase shadow-md active:scale-95"
            >
              <Sparkles className="h-3.5 w-3.5" />
              RSVP
            </a>

            <a
              href={EVENT_CONFIG.venue.googleMapsUrl}
              target="_blank"
              rel="noreferrer"
              className="flex min-h-[44px] items-center justify-center gap-1 rounded-full px-3 text-[11px] font-semibold text-[#f5e3ba] transition active:bg-white/10"
              aria-label="Open venue directions"
            >
              <MapPin className="h-4 w-4 text-[#ebd197]" />
              <span>Maps</span>
            </a>

            <button
              type="button"
              onClick={downloadIcsFile}
              className="flex min-h-[44px] items-center justify-center gap-1 rounded-full px-3 text-[11px] font-semibold text-[#f5e3ba] transition active:bg-white/10"
              aria-label="Add to calendar"
            >
              <Calendar className="h-4 w-4 text-[#ebd197]" />
              <span>Save</span>
            </button>

            <button
              type="button"
              onClick={onToggleMusic}
              aria-label={musicEnabled ? "Mute holiday music" : "Play holiday music"}
              className={`flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full border transition active:scale-95 ${
                musicEnabled
                  ? "border-[#ebd197]/70 bg-[#d6b267]/25 text-[#faecc8]"
                  : "border-white/15 bg-white/5 text-[#bfd0c7]"
              }`}
            >
              {musicEnabled ? (
                <Music className="h-4 w-4 animate-pulse" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
            </button>
          </div>
        </motion.nav>
      )}
    </AnimatePresence>
  );
}
