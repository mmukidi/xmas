"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Calendar,
  Check,
  CheckCircle2,
  Download,
  ExternalLink,
  Heart,
  Loader2,
  MapPin,
  Minus,
  Music,
  Plus,
  RotateCcw,
  Sparkles,
  Users,
} from "lucide-react";
import { EVENT_CONFIG } from "@/config/event";
import { buildGoogleCalendarUrl, downloadIcsFile } from "@/lib/calendar";
import { submitRsvp } from "@/lib/client-rsvp";
import type { RsvpStatus } from "@/lib/types";
import { GoldConfettiBurst } from "./GoldConfettiBurst";

interface RsvpFormProps {
  defaultGuestName?: string;
  onSubmitted: () => void;
}

interface SubmissionReceipt {
  name: string;
  email: string;
  status: RsvpStatus;
  guestsCount: number;
  updated: boolean;
  emailSent: boolean;
}

export function RsvpForm({ defaultGuestName, onSubmitted }: RsvpFormProps) {
  const [status, setStatus] = useState<RsvpStatus>("attending");
  const [name, setName] = useState(defaultGuestName ?? "");

  useEffect(() => {
    if (defaultGuestName && !name) {
      setName(defaultGuestName);
    }
  }, [defaultGuestName, name]);
  const [email, setEmail] = useState("");
  const [guestsCount, setGuestsCount] = useState(1);
  const [guestNames, setGuestNames] = useState("");
  const [dietary, setDietary] = useState<string[]>([]);
  const [dietaryNotes, setDietaryNotes] = useState("");
  const [songRequest, setSongRequest] = useState("");
  const [message, setMessage] = useState("");
  const [showOnWall, setShowOnWall] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<SubmissionReceipt | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);

  const gcalUrl = buildGoogleCalendarUrl();

  const toggleDietary = (item: string) => {
    setDietary((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const data = await submitRsvp({
        name,
        email,
        status,
        guestsCount: status === "attending" ? guestsCount : 0,
        guestNames,
        dietary,
        dietaryNotes,
        songRequest,
        message,
        showOnWall,
        invitedAs: defaultGuestName ?? "",
      });

      if (!data.ok || !data.record) {
        setError(data.error || "Please check your RSVP details and try again.");
        setSubmitting(false);
        return;
      }

      setReceipt({
        name: data.record.name,
        email: data.record.email,
        status: data.record.status,
        guestsCount: data.record.guestsCount,
        updated: Boolean(data.updated),
        emailSent: false,
      });

      if (data.record.status === "attending") {
        setShowConfetti(true);
        window.setTimeout(() => setShowConfetti(false), 3800);
      }

      onSubmitted();
    } catch {
      setError("Network error while saving your RSVP. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      id="rsvp"
      className="paper-card relative mx-auto max-w-3xl scroll-mt-24 overflow-hidden rounded-[32px] px-6 py-10 text-[#152a20] sm:px-12 sm:py-13"
    >
      <GoldConfettiBurst active={showConfetti} />

      <div className="mb-8 text-center">
        <p className="text-[11px] font-semibold tracking-[0.26em] text-[#8f6b25] uppercase">
          Kindly Reply By {EVENT_CONFIG.rsvpDeadline}
        </p>
        <h2 className="font-serif-display mt-1.5 text-3xl font-semibold text-[#0d271c] sm:text-5xl">
          RSVP for the Celebration
        </h2>
        <p className="mt-2 text-sm text-[#54665d]">
          Takes 15 seconds — no account needed. Re-submit with the same email
          anytime to update.
        </p>
      </div>

      <AnimatePresence mode="wait">
        {receipt ? (
          <motion.div
            key="receipt"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
            className="mx-auto max-w-lg rounded-2xl border border-[#cfa85b]/60 bg-[#fcfaf4] p-7 text-center shadow-md"
          >
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#0e291e] to-[#1a4935] text-[#f5e3ba] shadow-lg ring-4 ring-[#d6b267]/25">
              {receipt.status === "attending" ? (
                <CheckCircle2 className="h-8 w-8" />
              ) : (
                <Heart className="h-8 w-8" />
              )}
            </div>

            <p className="text-[11px] font-semibold tracking-[0.24em] text-[#8f6b25] uppercase">
              {receipt.updated ? "RSVP Updated" : "RSVP Confirmed"}
            </p>
            <h3 className="font-serif-display mt-1.5 text-3xl font-semibold text-[#0d271c]">
              {receipt.status === "attending"
                ? `We can't wait to celebrate with you, ${receipt.name}!`
                : `Thank you for letting us know, ${receipt.name}.`}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#4b5d54]">
              {receipt.status === "attending"
                ? `You're on the guest list for ${receipt.guestsCount} ${
                    receipt.guestsCount === 1 ? "guest" : "guests"
                  } on ${EVENT_CONFIG.dateDisplay}.`
                : "We will miss having you there and send our warmest holiday wishes your way."}
            </p>
            {receipt.emailSent && (
              <p className="mt-2 text-xs font-medium text-[#1b523b]">
                A confirmation email has been sent to {receipt.email}.
              </p>
            )}

            {receipt.status === "attending" && (
              <div className="mt-6 space-y-3 border-t border-[#e8dcc7] pt-5">
                <p className="text-xs font-semibold tracking-[0.2em] text-[#6a7a72] uppercase">
                  Save the Date
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={downloadIcsFile}
                    className="inline-flex items-center gap-2 rounded-full bg-[#0e291e] px-5 py-2.5 text-xs font-semibold text-[#fcf9f2] shadow-xs transition hover:bg-[#184231]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Apple / Outlook (.ics)
                  </button>
                  <a
                    href={gcalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-[#cfa85b] bg-[#f7efe0] px-5 py-2.5 text-xs font-semibold text-[#0e291e] transition hover:bg-[#efe1c5]"
                  >
                    <Calendar className="h-3.5 w-3.5" />
                    Google Calendar
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <a
                    href={EVENT_CONFIG.venue.googleMapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-[#d9ceb8] bg-white px-4 py-2.5 text-xs font-semibold text-[#2d4037] transition hover:bg-[#f6f1e6]"
                  >
                    <MapPin className="h-3.5 w-3.5 text-[#8f6b25]" />
                    Directions
                  </a>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setReceipt(null)}
              className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-[#5e7067] underline decoration-[#cfa85b]/60 underline-offset-4 transition hover:text-[#0e291e]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Need to change something? Edit my RSVP
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onSubmit={handleSubmit}
            className="mx-auto max-w-xl space-y-6"
          >
            {/* Attendance Selector */}
            <div className="grid grid-cols-2 gap-3.5">
              <button
                type="button"
                onClick={() => setStatus("attending")}
                className={`flex flex-col items-center justify-center rounded-2xl border-2 px-4 py-4.5 text-center transition ${
                  status === "attending"
                    ? "border-[#0e291e] bg-gradient-to-br from-[#0e291e] to-[#173f2f] text-[#fcf9f2] shadow-lg"
                    : "border-[#dfd2ba] bg-[#fcfaf4] text-[#283c33] hover:border-[#cfa85b]"
                }`}
              >
                <span className="flex items-center gap-1.5 font-serif-display text-xl font-semibold sm:text-2xl">
                  <Sparkles className="h-4 w-4 text-[#ebd197]" />
                  Joyfully Accepts
                </span>
                <span
                  className={`mt-0.5 text-xs ${
                    status === "attending"
                      ? "text-[#c9dad2]"
                      : "text-[#65776e]"
                  }`}
                >
                  Count me in!
                </span>
              </button>

              <button
                type="button"
                onClick={() => setStatus("declined")}
                className={`flex flex-col items-center justify-center rounded-2xl border-2 px-4 py-4.5 text-center transition ${
                  status === "declined"
                    ? "border-[#7a1e27] bg-gradient-to-br from-[#7a1e27] to-[#5e141b] text-[#fcf9f2] shadow-lg"
                    : "border-[#dfd2ba] bg-[#fcfaf4] text-[#283c33] hover:border-[#cfa85b]"
                }`}
              >
                <span className="font-serif-display text-xl font-semibold sm:text-2xl">
                  Regretfully Declines
                </span>
                <span
                  className={`mt-0.5 text-xs ${
                    status === "declined" ? "text-[#f2d0d3]" : "text-[#65776e]"
                  }`}
                >
                  Celebrating from afar
                </span>
              </button>
            </div>

            {/* Name & Email */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="rsvp-name"
                  className="mb-1.5 block text-xs font-semibold tracking-wider text-[#3b4f45] uppercase"
                >
                  Your Full Name *
                </label>
                <input
                  id="rsvp-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Sarah Mitchell"
                  className="w-full rounded-xl border border-[#d7c8ad] bg-[#fffdf8] px-4 py-3 text-base text-[#10241b] outline-none transition placeholder:text-[#96a39c] focus:border-[#0e291e] focus:ring-2 focus:ring-[#0e291e]/15 sm:text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="rsvp-email"
                  className="mb-1.5 block text-xs font-semibold tracking-wider text-[#3b4f45] uppercase"
                >
                  Email Address *
                </label>
                <input
                  id="rsvp-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[#d7c8ad] bg-[#fffdf8] px-4 py-3 text-base text-[#10241b] outline-none transition placeholder:text-[#96a39c] focus:border-[#0e291e] focus:ring-2 focus:ring-[#0e291e]/15 sm:text-sm"
                />
              </div>
            </div>

            {/* Attending-only fields */}
            <AnimatePresence initial={false}>
              {status === "attending" && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-5 overflow-hidden"
                >
                  {/* Party Size Stepper */}
                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e2d4bc] bg-[#fcfaf4] px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#efe5d1] text-[#0e291e]">
                        <Users className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#10241b]">
                          Total Guests in Your Party
                        </p>
                        <p className="text-xs text-[#61736a]">
                          Including yourself (up to{" "}
                          {EVENT_CONFIG.maxGuestsPerRsvp})
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        aria-label="Decrease guest count"
                        disabled={guestsCount <= 1}
                        onClick={() =>
                          setGuestsCount((c) => Math.max(1, c - 1))
                        }
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-[#d1bf9e] bg-white text-[#0e291e] transition hover:bg-[#f2e8d4] disabled:opacity-40"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-6 text-center font-serif-display text-2xl font-semibold text-[#0e291e]">
                        {guestsCount}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase guest count"
                        disabled={guestsCount >= EVENT_CONFIG.maxGuestsPerRsvp}
                        onClick={() =>
                          setGuestsCount((c) =>
                            Math.min(EVENT_CONFIG.maxGuestsPerRsvp, c + 1)
                          )
                        }
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-[#d1bf9e] bg-white text-[#0e291e] transition hover:bg-[#f2e8d4] disabled:opacity-40"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Additional Guest Names */}
                  {guestsCount > 1 && (
                    <div>
                      <label
                        htmlFor="rsvp-guest-names"
                        className="mb-1.5 block text-xs font-semibold tracking-wider text-[#3b4f45] uppercase"
                      >
                        Names of Additional Guests
                      </label>
                      <input
                        id="rsvp-guest-names"
                        type="text"
                        value={guestNames}
                        onChange={(e) => setGuestNames(e.target.value)}
                        placeholder="e.g. Alex Mitchell, Maya"
                        className="w-full rounded-xl border border-[#d7c8ad] bg-[#fffdf8] px-4 py-3 text-base text-[#10241b] outline-none transition placeholder:text-[#96a39c] focus:border-[#0e291e] focus:ring-2 focus:ring-[#0e291e]/15 sm:text-sm"
                      />
                    </div>
                  )}

                  {/* Dietary Pills */}
                  <div>
                    <p className="mb-2 text-xs font-semibold tracking-wider text-[#3b4f45] uppercase">
                      Dietary Preferences / Allergies (Optional)
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {EVENT_CONFIG.dietaryOptions.map((option) => {
                        const selected = dietary.includes(option);
                        return (
                          <button
                            key={option}
                            type="button"
                            onClick={() => toggleDietary(option)}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                              selected
                                ? "border-[#0e291e] bg-[#0e291e] text-[#fcf9f2]"
                                : "border-[#d8c9ae] bg-[#fffdf8] text-[#2e4238] hover:border-[#b88e3d]"
                            }`}
                          >
                            {selected && (
                              <Check className="h-3 w-3 text-[#ebd197]" />
                            )}
                            {option}
                          </button>
                        );
                      })}
                    </div>
                    <input
                      type="text"
                      value={dietaryNotes}
                      onChange={(e) => setDietaryNotes(e.target.value)}
                      placeholder="Any specific allergy or note for the kitchen?"
                      className="mt-2.5 w-full rounded-xl border border-[#d7c8ad] bg-[#fffdf8] px-4 py-2.5 text-base text-[#10241b] outline-none transition placeholder:text-[#96a39c] focus:border-[#0e291e] focus:ring-2 focus:ring-[#0e291e]/15 sm:text-sm"
                    />
                  </div>

                  {/* Song Request */}
                  <div>
                    <label
                      htmlFor="rsvp-song"
                      className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#3b4f45] uppercase"
                    >
                      <Music className="h-3.5 w-3.5 text-[#8f6b25]" />
                      {EVENT_CONFIG.songOrBringLabel}
                    </label>
                    <input
                      id="rsvp-song"
                      type="text"
                      value={songRequest}
                      onChange={(e) => setSongRequest(e.target.value)}
                      placeholder={EVENT_CONFIG.songOrBringPlaceholder}
                      className="w-full rounded-xl border border-[#d7c8ad] bg-[#fffdf8] px-4 py-3 text-base text-[#10241b] outline-none transition placeholder:text-[#96a39c] focus:border-[#0e291e] focus:ring-2 focus:ring-[#0e291e]/15 sm:text-sm"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Holiday Wish Message */}
            <div>
              <label
                htmlFor="rsvp-message"
                className="mb-1.5 block text-xs font-semibold tracking-wider text-[#3b4f45] uppercase"
              >
                Leave a Christmas Greeting or Note (Optional)
              </label>
              <textarea
                id="rsvp-message"
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Wishing everyone a magical Christmas..."
                className="w-full resize-none rounded-xl border border-[#d7c8ad] bg-[#fffdf8] px-4 py-3 text-base text-[#10241b] outline-none transition placeholder:text-[#96a39c] focus:border-[#0e291e] focus:ring-2 focus:ring-[#0e291e]/15 sm:text-sm"
              />
              <label className="mt-2 inline-flex cursor-pointer items-center gap-2 text-xs text-[#4b5d54]">
                <input
                  type="checkbox"
                  checked={showOnWall}
                  onChange={(e) => setShowOnWall(e.target.checked)}
                  className="h-4 w-4 rounded border-[#cbb998] accent-[#0e291e]"
                />
                Share my greeting on the invitation&apos;s Holiday Wishes Wall
              </label>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-[#b9444e]/40 bg-[#fdf0f1] px-4 py-3 text-sm text-[#842029]"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#0c261b] via-[#153e2d] to-[#0c261b] px-6 py-4 text-sm font-semibold tracking-wide text-[#faecc8] shadow-[0_14px_34px_-10px_rgba(10,30,22,0.8)] ring-1 ring-[#d6b267]/50 transition hover:brightness-110 active:scale-[0.99] disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Sending Your RSVP...
                </>
              ) : status === "attending" ? (
                "Confirm My RSVP"
              ) : (
                "Send Regrets & Holiday Wishes"
              )}
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
