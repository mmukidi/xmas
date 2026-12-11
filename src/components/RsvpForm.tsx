"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Heart,
  Leaf,
  Loader2,
  Minus,
  Plus,
  RotateCcw,
  Sparkles,
  Utensils,
} from "lucide-react";
import { EVENT_CONFIG } from "@/config/event";
import { submitRsvp } from "@/lib/client-rsvp";
import type { RsvpRecord, RsvpStatus } from "@/lib/types";
import { GoldConfettiBurst } from "./GoldConfettiBurst";
import { PartyTicketCard } from "./PartyTicketCard";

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
      <span className="text-sm font-semibold text-[#2d0c13]">{label}</span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label={`Decrease ${label}`}
          disabled={value <= 0}
          onClick={() => onChange(Math.max(0, value - 1))}
          className={`flex h-8 w-8 items-center justify-center rounded-full border bg-white transition disabled:opacity-35 ${btnClass}`}
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <span className="w-6 text-center font-serif-display text-xl font-bold text-[#2b0710]">
          {value}
        </span>
        <button
          type="button"
          aria-label={`Increase ${label}`}
          disabled={value >= 15}
          onClick={() => onChange(Math.min(15, value + 1))}
          className={`flex h-8 w-8 items-center justify-center rounded-full border bg-white transition disabled:opacity-35 ${btnClass}`}
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

export function RsvpForm({ defaultGuestName, onYesCelebrate }: RsvpFormProps) {
  // Starts BLANK so guests actively choose Yes or No and exact headcounts (zero inflated counts!)
  const [status, setStatus] = useState<RsvpStatus | null>(null);
  const [name, setName] = useState(defaultGuestName ?? "");
  const [contact, setContact] = useState("");
  const [adultsVeg, setAdultsVeg] = useState(0);
  const [adultsNonVeg, setAdultsNonVeg] = useState(0);
  const [kidsVeg, setKidsVeg] = useState(0);
  const [kidsNonVeg, setKidsNonVeg] = useState(0);
  const [allergies, setAllergies] = useState("");
  const [message, setMessage] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{
    record: RsvpRecord;
    updated: boolean;
  } | null>(null);
  const [showExplosion, setShowExplosion] = useState(false);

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

    if (!status) {
      setError("Please select Yes or No to let us know if you can make it.");
      return;
    }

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
        allergies,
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
    <div className="paper-card relative mx-auto w-full max-w-xl rounded-[26px] px-4 py-5 text-[#2d0a12] sm:rounded-[30px] sm:px-7 sm:py-6">
      <GoldConfettiBurst active={showExplosion} />

      <AnimatePresence mode="wait">
        {receipt ? (
          receipt.record.status === "yes" ? (
            <PartyTicketCard
              key="yes-ticket"
              record={receipt.record}
              updated={receipt.updated}
              onEdit={() => setReceipt(null)}
            />
          ) : (
            <motion.div
              key="no-receipt"
              initial={{ opacity: 0, y: 18, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55 }}
              className="py-4 text-center"
            >
              <div className="relative mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#871124] via-[#5f0a19] to-[#134a31] text-[#fff2cc] shadow-xl ring-4 ring-[#f3d78e]/45">
                <motion.div
                  animate={{ scale: [1, 1.15, 1] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                >
                  <Heart className="h-9 w-9 fill-[#f3d78e] text-[#fff2cc]" />
                </motion.div>
              </div>

              <p className="text-xs font-bold tracking-[0.22em] text-[#134a31] uppercase">
                ✦ Sending a Warm Christmas Hug ✦
              </p>

              <h3 className="font-serif-display mt-1.5 text-3xl font-bold text-[#6e0d1e] sm:text-4xl">
                We Will Miss You at the Party, {receipt.record.name}!
              </h3>

              <p className="mx-auto mt-2.5 max-w-md text-base leading-relaxed text-[#4f1d27]">
                The family games, festive feast, and Christmas cheer won&apos;t
                feel quite complete without you! Wishing you and your family a
                joyful, bright holiday season.
              </p>

              <p className="font-serif-display mt-3 text-xl font-semibold text-[#134a31] italic">
                — With love, Manu &amp; Minu 🎄✨
              </p>

              <button
                type="button"
                onClick={() => setReceipt(null)}
                className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-[#871124]/35 bg-[#fdf2f4] px-4 py-2 text-sm font-semibold text-[#6e0d1e] transition hover:bg-[#fae2e6]"
              >
                <RotateCcw className="h-4 w-4" />
                Plans changed? Switch to Yes!
              </button>
            </motion.div>
          )
        ) : (
          <motion.form
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onSubmit={handleSubmit}
            className="space-y-3"
          >
            <div className="text-center">
              {defaultGuestName && (
                <p className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-[#d6ad52] bg-gradient-to-r from-[#871124] to-[#134a31] px-3.5 py-0.5 text-[11px] font-bold tracking-[0.16em] text-[#fff2cc] uppercase shadow-sm">
                  <Sparkles className="h-3 w-3 text-[#f3d78e]" />
                  Personal RSVP For {defaultGuestName}
                </p>
              )}
              <p className="text-xs font-bold tracking-[0.18em] text-[#134a31] uppercase">
                Please RSVP by {EVENT_CONFIG.rsvpDeadline}
              </p>
              <h2 className="font-serif-display mt-0.5 text-2xl font-bold text-[#6e0d1e] sm:text-3xl">
                {defaultGuestName
                  ? `Can You Join Us, ${defaultGuestName}?`
                  : "Can You Join Us on Dec 25?"}
              </h2>
            </div>

            {/* Starts BLANK — user must choose Yes or No */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setStatus("yes");
                  setError(null);
                }}
                className={`flex min-h-[50px] items-center justify-center gap-1.5 rounded-2xl border-2 px-3 py-2.5 text-center font-serif-display text-lg font-bold transition sm:text-xl ${
                  status === "yes"
                    ? "border-[#871124] bg-gradient-to-r from-[#871124] to-[#b01831] text-[#fffaf2] shadow-md"
                    : "border-[#d8c4a8] bg-white text-[#4a1721] hover:border-[#b01831]"
                }`}
              >
                <Sparkles className="h-4 w-4 text-[#f3d78e]" />
                Yes, We&apos;re In!
              </button>

              <button
                type="button"
                onClick={() => {
                  setStatus("no");
                  setError(null);
                }}
                className={`flex min-h-[50px] items-center justify-center gap-1.5 rounded-2xl border-2 px-3 py-2.5 text-center font-serif-display text-lg font-bold transition sm:text-xl ${
                  status === "no"
                    ? "border-[#134a31] bg-gradient-to-r from-[#0e3a26] to-[#17583a] text-[#fffaf2] shadow-md"
                    : "border-[#d8c4a8] bg-white text-[#234232] hover:border-[#134a31]"
                }`}
              >
                No, Can&apos;t Make It
              </button>
            </div>

            {/* Name & REQUIRED Phone / Email */}
            <div className="grid gap-2.5 sm:grid-cols-2">
              <input
                type="text"
                required
                aria-label="Your Name or Family Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Name / Family Name *"
                className="w-full rounded-xl border border-[#cbb79b] bg-white px-3.5 py-2.5 text-base text-[#2b0710] outline-none placeholder:text-[#7c5c63] focus:border-[#871124]"
              />
              <input
                type="text"
                required
                aria-label="Phone Number or Email"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="Phone Number (or Email) *"
                className="w-full rounded-xl border border-[#cbb79b] bg-white px-3.5 py-2.5 text-base text-[#2b0710] outline-none placeholder:text-[#7c5c63] focus:border-[#871124]"
              />
            </div>

            {/* Veg & Non-Veg Counts + Allergies (shown only once user selects YES) */}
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
                    <div className="rounded-2xl border border-[#134a31]/30 bg-[#f5fbf7] p-3">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-[#0f422b] uppercase">
                          <Leaf className="h-3.5 w-3.5 text-[#146b44]" />
                          Vegetarian
                        </span>
                        <span className="rounded-full bg-[#134a31] px-2.5 py-0.5 text-xs font-bold text-[#fff2cc]">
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

                    <div className="rounded-2xl border border-[#871124]/28 bg-[#fff6f7] p-3">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-[#781022] uppercase">
                          <Utensils className="h-3.5 w-3.5 text-[#9e162c]" />
                          Non-Veg
                        </span>
                        <span className="rounded-full bg-[#871124] px-2.5 py-0.5 text-xs font-bold text-[#fff2cc]">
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

                  {/* Live Headcount Summary */}
                  <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-xl border border-[#d6ad52]/55 bg-[#fff9ec] px-3 py-1.5 text-xs font-bold text-[#471620]">
                    <span>
                      Total: {totalGuests} {totalGuests === 1 ? "Guest" : "Guests"}
                    </span>
                    <span className="text-[#c69638]">•</span>
                    <span>
                      {totalAdults} Adults, {totalKids} Kids
                    </span>
                    <span className="text-[#c69638]">•</span>
                    <span className="text-[#134a31]">{totalVeg} Veg</span>
                    <span>/</span>
                    <span className="text-[#871124]">{totalNonVeg} Non-Veg</span>
                  </div>

                  {/* Food Allergies Field */}
                  <div className="relative">
                    <AlertCircle className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#871124]" />
                    <input
                      type="text"
                      aria-label="Food allergies"
                      value={allergies}
                      onChange={(e) => setAllergies(e.target.value)}
                      placeholder="Food allergies? (e.g. peanuts, dairy, gluten, or none)"
                      className="w-full rounded-xl border border-[#cbb79b] bg-white py-2.5 pr-3.5 pl-10 text-base text-[#2b0710] outline-none placeholder:text-[#7c5c63] focus:border-[#871124]"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Quick Note */}
            {status && (
              <input
                type="text"
                aria-label="Quick Christmas note (optional)"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={
                  status === "yes"
                    ? "Leave a quick Christmas note for Manu & Minu (optional)..."
                    : "Leave a warm Christmas wish for Manu & Minu (optional)..."
                }
                className="w-full rounded-xl border border-[#cbb79b] bg-white px-3.5 py-2.5 text-base text-[#2b0710] outline-none placeholder:text-[#7c5c63] focus:border-[#871124]"
              />
            )}

            {error && (
              <p
                role="alert"
                className="rounded-xl border border-[#a8162a]/40 bg-[#fdf0f1] px-3.5 py-2 text-sm font-semibold text-[#871124]"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className={`flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-base font-bold tracking-wide text-[#fffaf2] shadow-lg transition active:scale-[0.98] disabled:opacity-60 ${
                status === "no"
                  ? "bg-gradient-to-r from-[#0e3a26] via-[#17583a] to-[#0e3a26] ring-1 ring-[#f3d78e]/65 hover:brightness-110"
                  : "bg-gradient-to-r from-[#7d0f21] via-[#b01831] to-[#7d0f21] ring-1 ring-[#f3d78e]/75 hover:brightness-110"
              }`}
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : status === "yes" ? (
                "Confirm & Get My Party Ticket 🎉"
              ) : status === "no" ? (
                "Send Wishes to Manu & Minu 💛"
              ) : (
                "Choose Yes or No Above to RSVP"
              )}
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
