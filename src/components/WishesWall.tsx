"use client";

import { motion } from "framer-motion";
import { Heart, Sparkles } from "lucide-react";
import type { PublicWish } from "@/lib/types";
import { DepthLayerCard } from "./ScrollDepthLayers";

interface WishesWallProps {
  wishes: PublicWish[];
  totalAttending: number;
}

export function WishesWall({ wishes, totalAttending }: WishesWallProps) {
  return (
    <section className="relative z-20 mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20">
      <DepthLayerCard offsetY={30}>
        <div className="glass-evergreen rounded-[30px] px-6 py-10 text-[#fcf9f2] sm:px-11 sm:py-12">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#d6b267]/20 pb-5">
            <div>
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.24em] text-[#ebd197] uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                Fireside Holiday Guestbook
              </p>
              <h2 className="font-serif-display mt-1 text-3xl font-medium text-[#fcf9f2] sm:text-4xl">
                Warm Wishes from Guests
              </h2>
            </div>

            {totalAttending > 0 && (
              <div className="inline-flex items-center gap-2 rounded-full border border-[#ebd197]/45 bg-[#153b2b]/90 px-4 py-1.5 text-xs font-semibold text-[#faecc8]">
                <Heart className="h-3.5 w-3.5 fill-[#ebd197] text-[#ebd197]" />
                {totalAttending} {totalAttending === 1 ? "guest" : "guests"}{" "}
                celebrating so far
              </div>
            )}
          </div>

          {wishes.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#d6b267]/35 bg-[#0a2117]/65 px-6 py-10 text-center">
              <p className="font-serif-display text-2xl text-[#f3dfb0] italic">
                Be the first to leave a Christmas greeting above!
              </p>
              <p className="mt-1.5 text-xs text-[#b5c7be]">
                Your holiday note will appear here on our fireside guestbook for
                friends &amp; family.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {wishes.map((wish, idx) => (
                <motion.article
                  key={wish.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-30px" }}
                  transition={{ duration: 0.5, delay: Math.min(idx * 0.06, 0.3) }}
                  className="relative flex flex-col justify-between rounded-2xl border border-[#d6b267]/28 bg-gradient-to-br from-[#133526]/85 to-[#0b2118]/90 p-5 shadow-md transition hover:-translate-y-0.5 hover:border-[#ebd197]/50"
                >
                  {/* Tiny Wax Seal Accent Dot */}
                  <span
                    aria-hidden="true"
                    className="absolute top-4 right-4 h-2.5 w-2.5 rounded-full bg-[#8c232c] ring-2 ring-[#ebd197]/45"
                  />
                  <p className="pr-5 font-serif-display text-lg leading-relaxed text-[#faf4e8] italic">
                    &ldquo;{wish.message}&rdquo;
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t border-[#d6b267]/18 pt-3 text-xs">
                    <span className="font-semibold text-[#f3dfb0]">
                      — {wish.name}
                    </span>
                    <span className="text-[11px] text-[#a5bbb0]">
                      {wish.status === "attending"
                        ? "Attending"
                        : "Sending love"}
                    </span>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </DepthLayerCard>
    </section>
  );
}
