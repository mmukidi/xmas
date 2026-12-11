"use client";

import { motion } from "framer-motion";
import { assetPath } from "@/lib/assets";

const POLAROIDS = [
  {
    src: "/images/polaroid-games.jpg",
    alt: "Family Christmas game night and kids craft table with wrapped prizes",
    caption: "Kids & Family Games",
    rotate: -4,
  },
  {
    src: "/images/bethlehem-home.jpg",
    alt: "Warm wooden Bethlehem Nativity shelf and snow-flocked indoor Christmas tree",
    caption: "Warm Holiday Home",
    rotate: 2.2,
  },
  {
    src: "/images/polaroid-feast.jpg",
    alt: "Festive candlelit Christmas dinner table beside a glowing holiday tree",
    caption: "Veg & Non-Veg Feast",
    rotate: -2.8,
  },
];

/**
 * Tilted family-feel Polaroid photo strip hanging on a glowing golden string of fairy lights.
 */
export function PolaroidStringStrip() {
  return (
    <div className="relative mx-auto w-full max-w-md pt-2.5 sm:max-w-lg">
      {/* Curved Golden Fairy-Light String */}
      <svg
        viewBox="0 0 500 30"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 left-0 h-7 w-full"
      >
        <path
          d="M8 5 Q250 28 492 5"
          stroke="#c69638"
          strokeWidth="1.6"
          strokeOpacity="0.85"
        />
        {[58, 125, 195, 250, 305, 375, 442].map((cx, i) => (
          <g key={cx}>
            <circle
              cx={cx}
              cy={9 + Math.sin((i / 6) * Math.PI) * 10}
              r="5"
              fill={i % 2 === 0 ? "#f5d782" : "#e85d75"}
              fillOpacity="0.38"
            />
            <circle
              cx={cx}
              cy={9 + Math.sin((i / 6) * Math.PI) * 10}
              r="2.2"
              fill="#fff7db"
            />
          </g>
        ))}
      </svg>

      {/* 3 Tilted Polaroids */}
      <div className="relative z-10 grid grid-cols-3 gap-2.5 px-1.5 pt-2 sm:gap-4">
        {POLAROIDS.map((item) => (
          <motion.figure
            key={item.caption}
            whileHover={{ rotate: 0, scale: 1.07, y: -4 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
            style={{ rotate: `${item.rotate}deg` }}
            className="relative rounded-md bg-[#fffdf8] p-1.5 pb-2 text-center shadow-[0_10px_24px_rgba(45,10,18,0.28)] ring-1 ring-[#c69638]/55"
          >
            {/* Tiny Gold Clothespin */}
            <span
              aria-hidden="true"
              className="absolute -top-2 left-1/2 h-3.5 w-1.5 -translate-x-1/2 rounded-sm bg-gradient-to-b from-[#fff2cc] to-[#b3862d] shadow-xs"
            />
            <div className="aspect-[4/3] overflow-hidden rounded-[3px] bg-[#2a070f]">
              <img
                src={assetPath(item.src)}
                alt={item.alt}
                className="h-full w-full object-cover"
              />
            </div>
            <figcaption className="mt-1.5 truncate font-serif-display text-[11px] font-bold text-[#4b0a16] sm:text-xs">
              {item.caption}
            </figcaption>
          </motion.figure>
        ))}
      </div>
    </div>
  );
}
