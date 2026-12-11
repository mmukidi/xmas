"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Gamepad2, Shirt, Sparkles, UtensilsCrossed, Wine } from "lucide-react";
import { assetPath } from "@/lib/assets";

export interface ShowcaseItem {
  id: string;
  tag: string;
  title: string;
  shortTitle: string;
  description: string;
  image: string;
  imagePosition?: string;
  alt: string;
  swatches?: Array<{ label: string; hex: string }>;
}

export const SHOWCASE_ITEMS: ShowcaseItem[] = [
  {
    id: "games",
    tag: "3:00 – 6:30 PM • All Ages",
    title: "Kids & Family Christmas Games",
    shortTitle: "Family Games",
    description:
      "Kids' holiday treasure hunt, crafts & giggles starting at 3 PM, followed by lively family team challenges, Christmas trivia & fun prizes for everyone!",
    image: "/images/polaroid-games.jpg",
    imagePosition: "object-center",
    alt: "Joyful family and kids gathered around a cozy wooden table playing Christmas board games with cookies and wrapped prizes",
  },
  {
    id: "dinner",
    tag: "6:30 PM • Veg & Non-Veg",
    title: "Festive Holiday Feast & Desserts",
    shortTitle: "Holiday Dinner",
    description:
      "Gather around a generous candlelit Christmas dinner featuring delicious vegetarian & non-vegetarian favorites, warm sides, and sweet holiday treats.",
    image: "/images/feast-dinner.jpg",
    imagePosition: "object-center",
    alt: "Candlelit crimson velvet and gold Christmas banquet table beside a glowing holiday tree",
  },
  {
    id: "drinks",
    tag: "All Evening • Cheers!",
    title: "Wine, Cocktails & Holiday Drinks",
    shortTitle: "Wine & Drinks",
    description:
      "Raise a glass with warm spiced mulled wine, festive cranberry cocktails, chilled wines, sparkling apple cider, and cozy hot cocoa for the kids.",
    image: "/images/wine-drinks.jpg",
    imagePosition: "object-[center_65%]",
    alt: "Steaming crystal goblets of spiced crimson mulled wine with cinnamon sticks and star anise beside a glowing Christmas fireplace",
  },
  {
    id: "dress",
    tag: "Holiday Style Guide",
    title: "Dress Code: Festive Red or Green",
    shortTitle: "Red & Green Attire",
    description:
      "Celebrate in classic Christmas colors — a cozy crimson red knit sweater, an emerald green holiday dress, or festive red, green & gold accents!",
    image: "/images/dress-code.jpg",
    imagePosition: "object-[center_20%]",
    alt: "Stylish couple dressed in a rich crimson red cable-knit sweater and a deep emerald green velvet dress toasting champagne by a Christmas tree",
    swatches: [
      { label: "Crimson Red", hex: "#9e142a" },
      { label: "Emerald Green", hex: "#125236" },
      { label: "Champagne Gold", hex: "#e5c16c" },
    ],
  },
];

interface AppleShowcaseBentoProps {
  selectedId: string;
  onSelect: (id: string) => void;
}

function getIcon(id: string) {
  switch (id) {
    case "games":
      return <Gamepad2 className="h-3.5 w-3.5 text-[#f3d78e]" />;
    case "dinner":
      return <UtensilsCrossed className="h-3.5 w-3.5 text-[#f3d78e]" />;
    case "drinks":
      return <Wine className="h-3.5 w-3.5 text-[#f3d78e]" />;
    default:
      return <Shirt className="h-3.5 w-3.5 text-[#f3d78e]" />;
  }
}

/**
 * Apple.com-inspired Liquid Glass Interactive Showcase:
 * Displays crystal-clear high-detail photography for Games, Dinner, Wine & Drinks,
 * and Red & Green Dress Code. Selecting any tile spotlights it cleanly and crossfades
 * the full-bleed stage backdrop behind the translucent glass.
 */
export function AppleShowcaseBento({
  selectedId,
  onSelect,
}: AppleShowcaseBentoProps) {
  const active =
    SHOWCASE_ITEMS.find((item) => item.id === selectedId) ?? SHOWCASE_ITEMS[0];

  return (
    <div className="w-full max-w-5xl space-y-3 sm:space-y-4">
      {/* Header */}
      <div className="text-center">
        <p className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/35 px-3.5 py-1 text-[11px] font-bold tracking-[0.22em] text-[#fff2cc] uppercase backdrop-blur-xl">
          <Sparkles className="h-3 w-3 text-[#f3d78e]" />
          Tap Any Card to Preview the Evening
        </p>
        <h2 className="font-serif-display mt-1.5 text-3xl font-bold tracking-[-0.015em] text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.75)] sm:text-5xl">
          Games, Feast, Drinks &amp; Style
        </h2>
      </div>

      {/* Apple Bento Spotlight + 4 High-Detail Photo Cards */}
      <div className="grid gap-3 md:grid-cols-12 md:gap-4">
        {/* Left/Top Large Crystal-Clear Featured Spotlight Card */}
        <div className="apple-glass relative overflow-hidden rounded-[26px] md:col-span-7">
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={{ opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex h-full flex-col"
            >
              {/* Unobstructed High-Detail Photo Window */}
              <div className="relative aspect-[16/9] w-full overflow-hidden sm:aspect-[16/10]">
                <img
                  src={assetPath(active.image)}
                  alt={active.alt}
                  className={`h-full w-full object-cover ${active.imagePosition ?? "object-center"}`}
                />
                {/* Ultra-subtle bottom edge blend only — photo stays razor sharp & bright */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/65 via-black/20 to-transparent"
                />
                <span className="apple-glass-pill absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold tracking-wider text-[#fff2cc] uppercase">
                  {getIcon(active.id)}
                  {active.tag}
                </span>
              </div>

              {/* Translucent Frosted Glass Caption Bar */}
              <div className="flex flex-1 flex-col justify-between p-4 text-left sm:p-5">
                <div>
                  <h3 className="font-serif-display text-2xl font-bold text-white sm:text-3xl">
                    {active.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-white/92 sm:text-[15.5px]">
                    {active.description}
                  </p>
                </div>

                {active.swatches && (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {active.swatches.map((swatch) => (
                      <span
                        key={swatch.label}
                        className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/35 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-md"
                      >
                        <span
                          className="h-3 w-3 rounded-full ring-1 ring-white/60"
                          style={{ backgroundColor: swatch.hex }}
                        />
                        {swatch.label}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Right/Bottom 2x2 Interactive High-Detail Photo Grid */}
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 md:col-span-5">
          {SHOWCASE_ITEMS.map((item) => {
            const isSelected = item.id === active.id;
            return (
              <motion.button
                key={item.id}
                type="button"
                onClick={() => onSelect(item.id)}
                whileHover={{ y: -3, scale: 1.015 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: "spring", stiffness: 320, damping: 24 }}
                className={`group relative overflow-hidden rounded-[20px] text-left transition ${
                  isSelected
                    ? "ring-2 ring-[#fff2cc] shadow-[0_18px_40px_rgba(0,0,0,0.65),0_0_25px_rgba(243,215,142,0.35)]"
                    : "ring-1 ring-white/25 opacity-90 hover:opacity-100 hover:ring-[#f3d78e]/70"
                }`}
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden md:aspect-auto md:h-full md:min-h-[152px]">
                  <img
                    src={assetPath(item.image)}
                    alt={item.alt}
                    className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${item.imagePosition ?? "object-center"}`}
                  />
                  {/* Sleek Apple bottom glass strip */}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-2.5 pt-7 pb-2.5 sm:px-3">
                    <div className="flex items-center gap-1.5">
                      {getIcon(item.id)}
                      <span className="truncate text-xs font-bold text-white sm:text-sm">
                        {item.shortTitle}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
