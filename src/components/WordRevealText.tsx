"use client";

import { motion } from "framer-motion";

interface WordRevealTextProps {
  text: string;
  active: boolean;
  className?: string;
  delayBase?: number;
}

/**
 * Smooth word-by-word text reveal triggered when the card enters view.
 */
export function WordRevealText({
  text,
  active,
  className = "",
  delayBase = 0,
}: WordRevealTextProps) {
  const words = text.split(" ");

  return (
    <p className={className}>
      {words.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          initial={{ opacity: 0, y: 6 }}
          animate={active ? { opacity: 1, y: 0 } : { opacity: 0.2, y: 4 }}
          transition={{
            duration: 0.36,
            delay: active ? delayBase + Math.min(idx * 0.022, 0.75) : 0,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="inline-block"
        >
          {word}
          {idx < words.length - 1 ? "\u00A0" : ""}
        </motion.span>
      ))}
    </p>
  );
}
