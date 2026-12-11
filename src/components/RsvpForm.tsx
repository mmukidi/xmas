"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BellRing,
  Calendar,
  ExternalLink,
  Heart,
  Leaf,
  Loader2,
  MapPin,
  Minus,
  PartyPopper,
  Plus,
  RotateCcw,
  Sparkles,
  Utensils,
} from "lucide-react";
import { EVENT_CONFIG } from "@/config/event";
import { buildGoogleCalendarUrl, downloadIcsFile } from "@/lib/calendar";
import { submitRsvp } from "@/lib/client-rsvp";
import type { RsvpRecord, RsvpStatus } from "@/lib/types";
import { ChristmasStarGraphic } from "./ChristmasStarGraphic";
import { GoldConfettiBurst } from "./GoldConfettiBurst";

interface RsvpFormProps {
  defaultGuestName?: string;
  onYesCelebrate: () => void;
}

interface CounterRowProps {
  label: string;
  value: number;
  onChange: (next: number) => void;
  accent: "green" | "red";
}

function CounterPill({ label, value, onChange, accent }: CounterRowProps) {
  const ringClass =
    accent === "green"
      ? "border-[#145238]/35 bg-[#eff8f3]"
      : "border-[#871124]/30 bg-[#fdf2f4]";
  const btnClass =
    accent === "green"
      ? "border-[#145238]/40 text-[#0e3d28] hover:bg-[#145238] hover:text-white"
      : "border-[#871124]/40 text-[#6e0e1e] hover:bg-[#871124] hover:text-white";

  return (
    <div
      className={`flex items-center justify-between rounded-xl border px-3 py-2 ${ringClass}`}
    >
      <span className="text-xs font-semibold text-[#2d0c13]">{label}</span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label={`Decrease ${label}`}
          disabled={value <= 0}
          onClick={() => onChange(Math.max(0, value - 1))}
          className={`flex h-7 w-7 items-center justify-center rounded-full border bg-white transition disabled:opacity-35 ${btnClass}`}
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <span className="w-5 text-center font-serif-display text-lg font-bold text-[#2b0710]">
          {value}
        </span>
        <button
          type="button"
          aria-label={`Increase ${label}`}
          disabled={value >= 15}
          onClick={() => onChange(Math.min(15, value + 1))}
          className={`flex h-7 w-7 items-center justify-center rounded-full border bg-white transition disabled:opacity-35 ${btnClass}`}
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

export function RsvpForm({ defaultGuestName, onYesCelebrate }: RsvpFormProps) {
  const [status, setStatus] = useState<RsvpStatus>("yes");
  const [name, setName] = useState(defaultGuestName ?? "");
  const [contact, setContact] = useState("");
  const [adultsVeg, setAdultsVeg] = useState(1);
  const [adultsNonVeg, setAdultsNonVeg] = useState(0);
  const [kidsVeg, setKidsVeg] = useState(0);
  const [kidsNonVeg, setKidsNonVeg] = useState(0);
  const [message, setMessage] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{
    record: RsvpRecord;
    updated: boolean;
  } | null>(null);
  const [showExplosion, setShowExplosion] = useState(false);

  const gcalUrl = buildGoogleCalendarUrl();

  useEffect(() => {
    if (defaultGuestName && !name) {
      setName(defaultGuestName);
    }
  }, [defaultGuestName, name]);

  const totalAdults = adultsVeg + adultsNonVeg;
  const totalKids = kidsVeg + kidsNonVeg;
  const totalVeg = adultsVeg + kidsVeg;
  const totalNonVeg = adultsNonVeg + kidsNonVeg;
  const totalGuests = totalAdults + totalKids;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const data = await submitRsvp({
        name,
        contact,
        status,
        adultsVeg,
        adultsNonVeg,
        kidsVeg,
        kidsNonVeg,
        message,
        invitedAs: defaultGuestName ?? "",
      });

      if (!data.ok || !data.record) {
        setError(data.error || "Please check your RSVP details.");
        setSubmitting(false);
        return;
      }

      setReceipt({
        record: data.record,
        updated: Boolean(data.updated),
      });

      if (data.record.status === "yes") {
        setShowExplosion(true);
        onYesCelebrate();
        window.setTimeout(() => setShowExplosion(false), 4500);
      }
    } catch {
      setError("Could not save your RSVP. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="paper-card relative mx-auto w-full max-w-xl rounded-[26px] px-4 py-5 text-[#2d0a12] sm:rounded-[30px] sm:px-8 sm:py-7">
      <GoldConfettiBurst active={showExplosion} />

      <AnimatePresence mode="wait">
        {receipt ? (
          receipt.record.status === "yes" ? (
            /* === CELEBRATION EXPLOSION YES RECEIPT === */
            <motion.div
              key="yes-receipt"
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ type: "spring", stiffness: 220, damping: 20 }}
              className="py-2 text-center"
            >
              <ChristmasStarGraphic size="md" className="mb-1" />

              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#134a31] px-3.5 py-1 text-[10px] font-bold tracking-[0.22em] text-[#fff2cc] uppercase">
                <PartyPopper className="h-3.5 w-3.5" />
                {receipt.updated ? "RSVP Updated!" : "Yay! You're Confirmed!"}
              </div>

              <h3 className="font-serif-display mt-2 text-3xl font-bold text-[#6e0d1e] sm:text-4xl">
                Can&apos;t Wait to Celebrate, {receipt.record.name}!
              </h3>

              <p className="mt-1.5 text-xs text-[#4b1a23] sm:text-sm">
                See you on <strong>Friday, Dec 25 at 3:00 PM</strong> at{" "}
                <strong>104 Corapeake Way, Apex, NC</strong>!
              </p>

              {/* Confirmed Count Summary */}
              <div className="mx-auto mt-3.5 grid max-w-md grid-cols-2 gap-2 rounded-2xl border border-[#d6ad52]/55 bg-[#fff9ef] p-3 text-xs">
                <div className="rounded-xl bg-[#eff8f3] px-3 py-2 text-[#0f3d28]">
                  <div className="font-bold">🌿 Veg: {receipt.record.adultsVeg + receipt.record.kidsVeg}</div>
                  <div className="text-[11px] opacity-85">
                    {receipt.record.adultsVeg} Adults • {receipt.record.kidsVeg} Kids
                  </div>
                </div>
                <div className="rounded-xl bg-[#fdf2f4] px-3 py-2 text-[#781022]">
                  <div className="font-bold">🍗 Non-Veg: {receipt.record.adultsNonVeg + receipt.record.kidsNonVeg}</div>
                  <div className="text-[11px] opacity-85">
                    {receipt.record.adultsNonVeg} Adults • {receipt.record.kidsNonVeg} Kids
                  </div>
                </div>
              </div>

              {/* Save to Calendar + Reminder & Maps */}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={downloadIcsFile}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#134a31] px-4 py-2 text-xs font-semibold text-[#fffaf2] shadow-md transition hover:bg-[#1a6242]"
                >
                  <BellRing className="h-3.5 w-3.5 text-[#f3d78e]" />
                  Add Calendar + Reminder
                </button>
                <a
                  href={gcalUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#871124]/40 bg-[#fdf2f4] px-4 py-2 text-xs font-semibold text-[#6e0d1e] transition hover:bg-[#fae2e6]"
                >
                  <Calendar className="h-3.5 w-3.5" />
                  Google Cal
                  <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href={EVENT_CONFIG.venue.googleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#d6ad52] bg-white px-3.5 py-2 text-xs font-semibold text-[#3c1119] transition hover:bg-[#faf2e6]"
                >
                  <MapPin className="h-3.5 w-3.5 text-[#871124]" />
                  Directions
                </a>
              </div>

              <button
                type="button"
                onClick={() => setReceipt(null)}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#6b3440] underline decoration-[#d6ad52] underline-offset-4 hover:text-[#6e0d1e]"
              >
                <RotateCcw className="h-3 w-3" />
                Change my RSVP
              </button>
            </motion.div>
          ) : (
            /* === CREATIVE WARM "WE WILL MISS YOU" NO RECEIPT === */
            <motion.div
              key="no-receipt"
              initial={{ opacity: 0, y: 18, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55 }}
              className="py-3 text-center"
            >
              <div className="relative mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#871124] via-[#5f0a19] to-[#134a31] text-[#fff2cc] shadow-xl ring-4 ring-[#f3d78e]/45">
                <motion.div
                  animate={{ scale: [1, 1.15, 1] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                >
                  <Heart className="h-9 w-9 fill-[#f3d78e] text-[#fff2cc]" />
                </motion.div>
              </div>

              <p className="text-[10px] font-bold tracking-[0.26em] text-[#134a31] uppercase">
                ✦ Sending a Virtual Christmas Hug ✦
              </p>

              <h3 className="font-serif-display mt-1.5 text-3xl font-bold text-[#6e0d1e] sm:text-4xl">
                We Will Miss You at the Party, {receipt.record.name}!
              </h3>

              <p className="mx-auto mt-2.5 max-w-md text-xs leading-relaxed text-[#4f1d27] sm:text-sm">
                The games, laughter, and Christmas cheer won&apos;t feel quite
                complete without you! Wishing you and your loved ones a magical,
                joyful Christmas filled with warmth and bright moments.
              </p>

              <p className="font-serif-display mt-3 text-xl font-semibold text-[#134a31] italic">
                — With love, Manu &amp; Minu 🎄✨
              </p>

              <button
                type="button"
                onClick={() => setReceipt(null)}
                className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-[#871124]/35 bg-[#fdf2f4] px-4 py-2 text-xs font-semibold text-[#6e0d1e] transition hover:bg-[#fae2e6]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Plans changed? Switch to Yes!
              </button>
            </motion.div>
          )
        ) : (
          /* === SIMPLE RSVP FORM === */
          <motion.form
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onSubmit={handleSubmit}
            className="space-y-3.5"
          >
            <div className="text-center">
              <p className="text-[10px] font-bold tracking-[0.26em] text-[#134a31] uppercase">
                ✦ Quick RSVP • Dec 25, 3 PM – 11 PM ✦
              </p>
              <h2 className="font-serif-display mt-0.5 text-2xl font-bold text-[#6e0d1e] sm:text-3xl">
                Are You Coming to Our Party?
              </h2>
            </div>

            {/* Simple Yes / No Buttons */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setStatus("yes")}
                className={`flex items-center justify-center gap-1.5 rounded-2xl border-2 px-3 py-3 text-center font-serif-display text-lg font-bold transition sm:text-xl ${
                  status === "yes"
                    ? "border-[#871124] bg-gradient-to-r from-[#871124] to-[#b01831] text-[#fffaf2] shadow-md"
                    : "border-[#e3d2bc] bg-white text-[#4a1721] hover:border-[#b01831]"
                }`}
              >
                <Sparkles className="h-4 w-4 text-[#f3d78e]" />
                Yes, We&apos;re In!
              </button>

              <button
                type="button"
                onClick={() => setStatus("no")}
                className={`flex items-center justify-center gap-1.5 rounded-2xl border-2 px-3 py-3 text-center font-serif-display text-lg font-bold transition sm:text-xl ${
                  status === "no"
                    ? "border-[#134a31] bg-gradient-to-r from-[#0e3a26] to-[#17583a] text-[#fffaf2] shadow-md"
                    : "border-[#e3d2bc] bg-white text-[#234232] hover:border-[#134a31]"
                }`}
              >
                No, Can&apos;t Make It
              </button>
            </div>

            {/* Name & Optional Phone/Email */}
            <div className="grid gap-2.5 sm:grid-cols-2">
              <input
                type="text"
                required
                aria-label="Your Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Name / Family Name *"
                className="w-full rounded-xl border border-[#d7c6ae] bg-white px-3.5 py-2.5 text-base text-[#2b0710] outline-none placeholder:text-[#9c7d83] focus:border-[#871124] sm:text-sm"
              />
              <input
                type="text"
                aria-label="Phone or Email (Optional)"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="Phone or Email (Optional)"
                className="w-full rounded-xl border border-[#d7c6ae] bg-white px-3.5 py-2.5 text-base text-[#2b0710] outline-none placeholder:text-[#9c7d83] focus:border-[#871124] sm:text-sm"
              />
            </div>

            {/* Simple Veg & Non-Veg Counts for Adults & Kids */}
            <AnimatePresence initial={false}>
              {status === "yes" && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-2.5 overflow-hidden"
                >
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {/* Vegetarian Box (30% Pine Green) */}
                    <div className="rounded-2xl border border-[#134a31]/30 bg-[#f5fbf7] p-3">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-[#0f422b] uppercase">
                          <Leaf className="h-3.5 w-3.5 text-[#146b44]" />
                          Vegetarian
                        </span>
                        <span className="rounded-full bg-[#134a31] px-2 py-0.5 text-[10px] font-bold text-[#fff2cc]">
                          {totalVeg} Veg
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        <CounterPill
                          label="Adults (Veg)"
                          value={adultsVeg}
                          onChange={setAdultsVeg}
                          accent="green"
                        />
                        <CounterPill
                          label="Kids (Veg)"
                          value={kidsVeg}
                          onChange={setKidsVeg}
                          accent="green"
                        />
                      </div>
                    </div>

                    {/* Non-Veg Box (60% Festive Red) */}
                    <div className="rounded-2xl border border-[#871124]/28 bg-[#fff6f7] p-3">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-[#781022] uppercase">
                          <Utensils className="h-3.5 w-3.5 text-[#9e162c]" />
                          Non-Veg
                        </span>
                        <span className="rounded-full bg-[#871124] px-2 py-0.5 text-[10px] font-bold text-[#fff2cc]">
                          {totalNonVeg} Non-Veg
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        <CounterPill
                          label="Adults (Non-Veg)"
                          value={adultsNonVeg}
                          onChange={setAdultsNonVeg}
                          accent="red"
                        />
                        <CounterPill
                          label="Kids (Non-Veg)"
                          value={kidsNonVeg}
                          onChange={setKidsNonVeg}
                          accent="red"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Live Headcount Summary Pill */}
                  <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-xl border border-[#d6ad52]/50 bg-[#fff9ec] px-3 py-1.5 text-[11px] font-semibold text-[#471620]">
                    <span>Total: {totalGuests} {totalGuests === 1 ? "Guest" : "Guests"}</span>
                    <span className="text-[#c69638]">•</span>
                    <span>{totalAdults} Adults, {totalKids} Kids</span>
                    <span className="text-[#c69638]">•</span>
                    <span className="text-[#134a31]">{totalVeg} Veg</span>
                    <span>/</span>
                    <span className="text-[#871124]">{totalNonVeg} Non-Veg</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Optional Quick Note */}
            <input
              type="text"
              aria-label="Quick Christmas note (optional)"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={
                status === "yes"
                  ? "Quick note for Manu & Minu (optional)..."
                  : "Leave a warm Christmas wish (optional)..."
              }
              className="w-full rounded-xl border border-[#d7c6ae] bg-white px-3.5 py-2.5 text-base text-[#2b0710] outline-none placeholder:text-[#9c7d83] focus:border-[#871124] sm:text-sm"
            />

            {error && (
              <p
                role="alert"
                className="rounded-xl border border-[#a8162a]/40 bg-[#fdf0f1] px-3 py-2 text-xs font-medium text-[#871124]"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className={`flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold tracking-wide text-[#fffaf2] shadow-lg transition active:scale-[0.98] disabled:opacity-60 ${
                status === "yes"
                  ? "bg-gradient-to-r from-[#7d0f21] via-[#b01831] to-[#7d0f21] ring-1 ring-[#f3d78e]/70 hover:brightness-110"
                  : "bg-gradient-to-r from-[#0e3a26] via-[#17583a] to-[#0e3a26] ring-1 ring-[#f3d78e]/60 hover:brightness-110"
              }`}
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : status === "yes" ? (
                "Yes, Count Us In! 🎉"
              ) : (
                "Send Wishes to Manu & Minu 💛"
              )}
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
