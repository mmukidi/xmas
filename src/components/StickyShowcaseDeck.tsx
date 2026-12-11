"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  Calendar,
  Clock,
  Download,
  ExternalLink,
  MapPin,
  Shirt,
  Sparkles,
} from "lucide-react";
import { EVENT_CONFIG } from "@/config/event";
import { assetPath } from "@/lib/assets";
import { buildGoogleCalendarUrl, downloadIcsFile } from "@/lib/calendar";

const PALETTE_SWATCHES = [
  { name: "Midnight Emerald", hex: "#0f3324", ring: "#4d9174" },
  { name: "Champagne Gold", hex: "#d6b267", ring: "#f6e4bc" },
  { name: "Velvet Crimson", hex: "#7f1d27", ring: "#c85b66" },
  { name: "Candlelight Ivory", hex: "#f5ecda", ring: "#d6b267" },
];

interface StickyCardWrapperProps {
  index: number;
  imageSrc: string;
  imageAlt: string;
  chapterLabel: string;
  children: React.ReactNode;
}

/**
 * Individual pinned stacking card:
 * Sticks smoothly near top of screen while the next card physically slides UP over it,
 * subtly scaling down and deepening the scrim behind the incoming card.
 */
function StickyDeckCard({
  index,
  imageSrc,
  imageAlt,
  chapterLabel,
  children,
}: StickyCardWrapperProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ["start end", "end start"],
  });

  // Subtle background zoom + card depth scale-back as it passes the sticky peak
  const imgScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.14, 1.04, 1.0]);
  const cardScale = useTransform(scrollYProgress, [0.55, 1], [1, 0.94]);
  const dimOpacity = useTransform(scrollYProgress, [0.55, 1], [0, 0.45]);

  return (
    <div
      ref={cardRef}
      style={{ top: `${68 + index * 14}px`, zIndex: 10 + index }}
      className="sticky mx-auto mb-8 w-full max-w-5xl px-3 sm:mb-12 sm:px-6"
    >
      <motion.div
        style={{ scale: cardScale, transformOrigin: "top center" }}
        className="relative min-h-[74svh] overflow-hidden rounded-[28px] border border-[#ebd197]/45 bg-[#071811] shadow-[0_32px_90px_-16px_rgba(0,0,0,0.9)] sm:min-h-[78svh] sm:rounded-[34px]"
      >
        {/* Parallax Editorial Photograph */}
        <motion.img
          src={imageSrc}
          alt={imageAlt}
          style={{ scale: imgScale }}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
        />

        {/* Deep Luxury Scrim for Razor-Sharp Mobile Legibility */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#040f0a]/80 via-[#06160f]/58 to-[#040f0a]/92"
        />

        {/* Dimming veil that deepens as next card stacks over this one */}
        <motion.div
          style={{ opacity: dimOpacity }}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[#020805]"
        />

        {/* Subtle Inner Gold Hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 rounded-[20px] border border-[#ebd197]/22 sm:inset-4 sm:rounded-[26px]"
        />

        {/* Card Content */}
        <div className="relative z-10 flex min-h-[74svh] flex-col justify-between p-6 sm:min-h-[78svh] sm:p-11">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#ebd197]/45 bg-[#061710]/75 px-3.5 py-1 text-[10px] font-semibold tracking-[0.26em] text-[#f5e3ba] uppercase backdrop-blur-md">
              <Sparkles className="h-3 w-3 text-[#ebd197]" />
              {chapterLabel}
            </span>
            <span className="shrink-0 whitespace-nowrap font-serif-display text-sm tracking-[0.2em] text-[#ebd197]/85">
              0{index + 1} / 03
            </span>
          </div>

          <div className="my-auto py-6">{children}</div>
        </div>
      </motion.div>
    </div>
  );
}

/**
 * ACT III: Viral Sticky Stacking Photographic Deck
 * 3 luxury chapters physically stack over one another as you scroll with your thumb.
 */
export function StickyShowcaseDeck() {
  const gcalUrl = buildGoogleCalendarUrl();
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress: timelineProgress } = useScroll({
    target: timelineRef,
    offset: ["start 85%", "end 55%"],
  });
  const timelineScaleY = useTransform(timelineProgress, [0, 1], [0, 1]);

  return (
    <section aria-label="Celebration Chapters" className="relative z-20 py-6 sm:py-10">
      {/* Chapter Header */}
      <div className="mx-auto mb-8 max-w-2xl px-5 text-center sm:mb-12">
        <p className="text-[11px] font-semibold tracking-[0.28em] text-[#ebd197] uppercase">
          The Evening Unfolds
        </p>
        <h2 className="font-serif-display mt-1.5 text-3xl font-medium text-[#fcf9f2] sm:text-5xl">
          Scroll Through the Celebration
        </h2>
      </div>

      {/* CARD 1: THE CANDLELIT GALA — WHEN & WHERE */}
      <StickyDeckCard
        index={0}
        imageSrc={assetPath("/images/feast-table.jpg")}
        imageAlt="Candlelit Christmas Eve banquet table with brass candelabras and evergreen garland"
        chapterLabel="Chapter I • When & Where"
      >
        <div className="mx-auto max-w-3xl">
          <h3 className="font-serif-display text-center text-3xl font-medium text-[#fcf9f2] drop-shadow-[0_4px_18px_rgba(0,0,0,0.85)] sm:text-5xl">
            Candlelit Holiday Feast
          </h3>
          <p className="mx-auto mt-2 max-w-xl text-center text-xs leading-relaxed text-[#e5ded0]/90 sm:text-sm">
            Gather around brass candelabras, evergreen boughs, and seasonal
            hospitality at {EVENT_CONFIG.venue.name}.
          </p>

          <div className="mt-7 grid gap-4 sm:grid-cols-2">
            {/* When */}
            <div className="glass-evergreen rounded-2xl p-5">
              <div className="flex items-center gap-2.5 text-[#ebd197]">
                <Calendar className="h-4 w-4" />
                <span className="text-[11px] font-semibold tracking-[0.22em] uppercase">
                  Date &amp; Time
                </span>
              </div>
              <p className="font-serif-display mt-2 text-2xl font-semibold text-[#fcf9f2]">
                {EVENT_CONFIG.dateDisplay}
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-[#d0ded7]">
                <Clock className="h-3.5 w-3.5 text-[#ebd197]" />
                {EVENT_CONFIG.timeDisplay}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={downloadIcsFile}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#ebd197]/55 bg-[#d6b267]/20 px-3.5 py-1.5 text-xs font-semibold text-[#faecc8] transition hover:bg-[#d6b267]/35"
                >
                  <Download className="h-3.5 w-3.5" />
                  Apple / .ics
                </button>
                <a
                  href={gcalUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/20 bg-white/8 px-3.5 py-1.5 text-xs font-semibold text-[#fcf9f2] transition hover:bg-white/15"
                >
                  Google Cal
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>

            {/* Where */}
            <div className="glass-evergreen rounded-2xl p-5">
              <div className="flex items-center gap-2.5 text-[#ebd197]">
                <MapPin className="h-4 w-4" />
                <span className="text-[11px] font-semibold tracking-[0.22em] uppercase">
                  Location
                </span>
              </div>
              <p className="font-serif-display mt-2 text-2xl font-semibold text-[#fcf9f2]">
                {EVENT_CONFIG.venue.name}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#d0ded7]">
                {EVENT_CONFIG.venue.addressLine1}, {EVENT_CONFIG.venue.addressLine2}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <a
                  href={EVENT_CONFIG.venue.googleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#ebd197]/55 bg-[#d6b267]/20 px-3.5 py-1.5 text-xs font-semibold text-[#faecc8] transition hover:bg-[#d6b267]/35"
                >
                  Google Maps
                  <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href={EVENT_CONFIG.venue.appleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/20 bg-white/8 px-3.5 py-1.5 text-xs font-semibold text-[#fcf9f2] transition hover:bg-white/15"
                >
                  Apple Maps
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </StickyDeckCard>

      {/* CARD 2: COUTURE DRESS CODE & FESTIVE PALETTE */}
      <StickyDeckCard
        index={1}
        imageSrc={assetPath("/images/ornament-detail.jpg")}
        imageAlt="Hand-blown antique gold and deep crimson glass Christmas ornaments"
        chapterLabel="Chapter II • Attire & Palette"
      >
        <div className="mx-auto max-w-2xl text-center">
          <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full border border-[#ebd197]/55 bg-[#0b2319]/80 text-[#ebd197]">
            <Shirt className="h-5 w-5" />
          </div>
          <h3 className="font-serif-display text-3xl font-medium text-[#fcf9f2] drop-shadow-[0_4px_18px_rgba(0,0,0,0.85)] sm:text-5xl">
            {EVENT_CONFIG.dressCode.title}
          </h3>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#ece5d7] sm:text-base">
            {EVENT_CONFIG.dressCode.description}
          </p>

          {/* Luxury Tactile Color Swatches */}
          <div className="glass-evergreen mx-auto mt-7 max-w-xl rounded-2xl p-5 sm:p-6">
            <p className="mb-4 text-[10px] font-semibold tracking-[0.26em] text-[#ebd197] uppercase">
              Suggested Evening Palette
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {PALETTE_SWATCHES.map((swatch) => (
                <div
                  key={swatch.name}
                  className="flex flex-col items-center gap-2 rounded-xl border border-white/10 bg-black/20 px-2 py-3"
                >
                  <span
                    style={{
                      backgroundColor: swatch.hex,
                      boxShadow: `0 0 0 2px ${swatch.ring}, 0 8px 18px rgba(0,0,0,0.5)`,
                    }}
                    className="h-9 w-9 rounded-full"
                  />
                  <span className="text-[11px] font-medium text-[#f5efe2]">
                    {swatch.name}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-4 border-t border-[#d6b267]/20 pt-3.5 text-xs text-[#c8d8d0]">
              {EVENT_CONFIG.venue.notes}
            </p>
          </div>
        </div>
      </StickyDeckCard>

      {/* CARD 3: FIRESIDE ORDER OF THE EVENING WITH SCROLL-DRAWN TIMELINE */}
      <StickyDeckCard
        index={2}
        imageSrc={assetPath("/images/fireplace-lounge.jpg")}
        imageAlt="Grand stone fireplace decorated with evergreen cedar garland and spiced mulled wine"
        chapterLabel="Chapter III • Order of the Evening"
      >
        <div className="mx-auto max-w-2xl">
          <div className="mb-6 text-center">
            <h3 className="font-serif-display text-3xl font-medium text-[#fcf9f2] drop-shadow-[0_4px_18px_rgba(0,0,0,0.85)] sm:text-5xl">
              Festive Highlights
            </h3>
            <p className="mt-1.5 text-xs text-[#dfd8ca] sm:text-sm">
              From spiced mulled wine at dusk to fireside carols under the stars
            </p>
          </div>

          <div
            ref={timelineRef}
            className="glass-evergreen relative rounded-2xl p-5 sm:p-8"
          >
            {/* Scroll-Drawn Glowing Golden Timeline Spine */}
            <div
              aria-hidden="true"
              className="absolute top-8 bottom-8 left-[29px] w-px bg-[#d6b267]/20 sm:left-[41px]"
            />
            <motion.div
              style={{ scaleY: timelineScaleY }}
              aria-hidden="true"
              className="absolute top-8 bottom-8 left-[29px] w-[2px] origin-top bg-gradient-to-b from-[#f6e4bc] via-[#d6b267] to-[#b88e3d] shadow-[0_0_10px_rgba(235,209,151,0.8)] sm:left-[41px]"
            />

            <div className="space-y-5 pl-8 sm:space-y-6 sm:pl-10">
              {EVENT_CONFIG.schedule.map((item, idx) => (
                <motion.div
                  key={item.time}
                  initial={{ opacity: 0, x: 14 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-30px" }}
                  transition={{ duration: 0.45, delay: idx * 0.08 }}
                  className="relative"
                >
                  <span className="absolute top-1.5 -left-[29px] flex h-4 w-4 items-center justify-center rounded-full border border-[#f6e4bc] bg-[#8c232c] shadow-[0_0_12px_rgba(235,209,151,0.75)] sm:-left-[35px]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#faecc8]" />
                  </span>
                  <div className="flex flex-col sm:flex-row sm:items-baseline sm:gap-4">
                    <span className="w-20 shrink-0 text-[11px] font-bold tracking-[0.16em] text-[#ebd197] uppercase">
                      {item.time}
                    </span>
                    <div>
                      <h4 className="font-serif-display text-xl font-semibold text-[#fcf9f2]">
                        {item.title}
                      </h4>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#cfdcd5] sm:text-sm">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </StickyDeckCard>
    </section>
  );
}
