"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  ExternalLink,
  Leaf,
  Link2,
  Loader2,
  Lock,
  LogOut,
  MessageCircle,
  QrCode,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  Users,
  Utensils,
} from "lucide-react";
import { EVENT_CONFIG, formatNameToSlug } from "@/config/event";
import { BASE_PATH } from "@/lib/assets";
import {
  computeRsvpStats,
  downloadRsvpsCsv,
  isHostUnlocked,
  listRsvpRecords,
  lockHost,
  removeRsvpRecord,
  unlockHost,
} from "@/lib/client-rsvp";
import type { RsvpRecord, RsvpStats } from "@/lib/types";

type ActiveTab = "guests" | "share";
type StatusFilter = "all" | "yes" | "no";

export function AdminDashboard() {
  const [authenticated, setAuthenticated] = useState(false);
  const [pin, setPin] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);

  const [records, setRecords] = useState<RsvpRecord[]>([]);
  const [stats, setStats] = useState<RsvpStats | null>(null);
  const [loading, setLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<ActiveTab>("guests");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [baseUrl, setBaseUrl] = useState("");
  const [singleGuest, setSingleGuest] = useState("Sarah & Alex");
  const [bulkGuests, setBulkGuests] = useState(
    "Sarah & Alex\nThe Patel Family\nDavid Chen"
  );
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    setAuthenticated(isHostUnlocked());
    setBaseUrl(`${window.location.origin}${BASE_PATH}`);
  }, []);

  const fetchRsvps = useCallback(async () => {
    setLoading(true);
    try {
      const list = await listRsvpRecords();
      setRecords(list);
      setStats(computeRsvpStats(list));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authenticated) {
      fetchRsvps();
    }
  }, [authenticated, fetchRsvps]);

  const buildInviteUrl = useCallback(
    (guestName: string) => {
      const root = baseUrl || `http://localhost:3000${BASE_PATH}`;
      const clean = guestName.trim();
      return clean ? `${root}/?to=${encodeURIComponent(clean)}` : `${root}/`;
    },
    [baseUrl]
  );

  const buildShareMessage = useCallback(
    (guestName: string) => {
      const link = buildInviteUrl(guestName);
      const displayGuest = guestName.trim() || "Friend";
      return EVENT_CONFIG.whatsappTemplate
        .replace("{guest}", displayGuest)
        .replace("{title}", EVENT_CONFIG.title)
        .replace("{date}", EVENT_CONFIG.dateDisplay)
        .replace("{time}", EVENT_CONFIG.timeDisplay)
        .replace("{link}", link);
    },
    [buildInviteUrl]
  );

  const singleInviteUrl = useMemo(
    () => buildInviteUrl(singleGuest),
    [buildInviteUrl, singleGuest]
  );

  useEffect(() => {
    if (!authenticated || !singleInviteUrl) return;
    QRCode.toDataURL(singleInviteUrl, {
      width: 280,
      margin: 2,
      color: { dark: "#6e0d1e", light: "#fffcf7" },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(""));
  }, [authenticated, singleInviteUrl]);

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Ignore clipboard errors
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!unlockHost(pin)) {
      setAuthError("Invalid host PIN. Please try again.");
      return;
    }
    setAuthenticated(true);
    setPin("");
  };

  const handleLogout = () => {
    lockHost();
    setAuthenticated(false);
    setRecords([]);
    setStats(null);
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Remove RSVP from ${name}?`)) return;
    setDeletingId(id);
    try {
      await removeRsvpRecord(id);
      await fetchRsvps();
    } finally {
      setDeletingId(null);
    }
  };

  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((r) => {
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.contact.toLowerCase().includes(q) ||
        r.message.toLowerCase().includes(q)
      );
    });
  }, [records, search, statusFilter]);

  const parsedBulkGuests = useMemo(
    () =>
      bulkGuests
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
    [bulkGuests]
  );

  if (!authenticated) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
        <div className="paper-card w-full max-w-md rounded-[26px] p-8 text-[#2d0a12]">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#871124] text-[#fff2cc]">
            <Lock className="h-5 w-5" />
          </div>
          <p className="text-center text-[11px] font-bold tracking-[0.22em] text-[#134a31] uppercase">
            Manu &amp; Minu Host Area
          </p>
          <h1 className="font-serif-display mt-1 text-center text-3xl font-bold text-[#6e0d1e]">
            Party RSVP Dashboard
          </h1>
          <p className="mt-2 text-center text-xs leading-relaxed text-[#5c2c35]">
            Enter your host PIN to view Adults &amp; Kids Veg / Non-Veg counts
            and generate personalized WhatsApp links &amp; QR codes.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <input
              type="password"
              required
              autoFocus
              aria-label="Host PIN"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="Enter PIN (default: 2026)"
              className="w-full rounded-xl border border-[#d7c6ae] bg-white px-4 py-3 text-base text-[#2b0710] outline-none focus:border-[#871124] sm:text-sm"
            />

            {authError && (
              <p className="rounded-xl border border-[#a8162a]/40 bg-[#fdf0f1] px-3.5 py-2.5 text-xs text-[#871124]">
                {authError}
              </p>
            )}

            <button
              type="submit"
              className="flex w-full items-center justify-center rounded-full bg-gradient-to-r from-[#7d0f21] to-[#a6172d] px-5 py-3.5 text-sm font-bold text-[#fffaf2] shadow-md transition hover:brightness-110"
            >
              Unlock Dashboard
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#134a31] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Return to Invitation
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Top Header */}
        <header className="glass-red flex flex-wrap items-center justify-between gap-4 rounded-2xl px-6 py-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.2em] text-[#f3d78e] uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                Manu &amp; Minu Host Dashboard
              </span>
              {stats?.backend && (
                <span className="rounded-full bg-[#134a31] px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#fff2cc] uppercase">
                  {stats.backend}
                </span>
              )}
            </div>
            <h1 className="font-serif-display mt-0.5 text-2xl font-semibold text-[#fffaf2] sm:text-3xl">
              Dec 25 Christmas Party • Catering &amp; Guest Tracker
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-medium text-[#fffaf2] transition hover:bg-white/20"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              View Invite
            </Link>
            <button
              type="button"
              onClick={fetchRsvps}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#f3d78e]/45 bg-[#134a31] px-3.5 py-2 text-xs font-semibold text-[#fff2cc] transition hover:bg-[#196140]"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
              Refresh
            </button>
            <button
              type="button"
              onClick={() => downloadRsvpsCsv(records)}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#c69638] to-[#f3d78e] px-4 py-2 text-xs font-bold text-[#2b050b]"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-medium text-[#f2d6db]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </header>

        {/* Exact Adults & Kids Veg / Non-Veg Catering Summary */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="glass-red rounded-2xl p-5">
            <p className="text-[11px] font-bold tracking-[0.18em] text-[#f3d78e] uppercase">
              Total Guests Coming
            </p>
            <p className="font-serif-display mt-1.5 text-4xl font-bold text-[#fffaf2]">
              {stats?.totalHeadcount ?? 0}
            </p>
            <p className="mt-1 text-xs text-[#f5d8dc]">
              {stats?.totalAdults ?? 0} Adults • {stats?.totalKids ?? 0} Kids
            </p>
          </div>

          <div className="glass-green rounded-2xl p-5">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.18em] text-[#a7f3d0] uppercase">
              <Leaf className="h-3.5 w-3.5" />
              Total Vegetarian
            </p>
            <p className="font-serif-display mt-1.5 text-4xl font-bold text-[#fffaf2]">
              {stats?.totalVeg ?? 0}
            </p>
            <p className="mt-1 text-xs text-[#d1fae5]">
              {stats?.adultsVeg ?? 0} Adults Veg • {stats?.kidsVeg ?? 0} Kids Veg
            </p>
          </div>

          <div className="glass-red rounded-2xl p-5">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.18em] text-[#fecdd3] uppercase">
              <Utensils className="h-3.5 w-3.5" />
              Total Non-Veg
            </p>
            <p className="font-serif-display mt-1.5 text-4xl font-bold text-[#fffaf2]">
              {stats?.totalNonVeg ?? 0}
            </p>
            <p className="mt-1 text-xs text-[#ffe4e6]">
              {stats?.adultsNonVeg ?? 0} Adults Non-Veg •{" "}
              {stats?.kidsNonVeg ?? 0} Kids Non-Veg
            </p>
          </div>

          <div className="glass-green rounded-2xl p-5">
            <p className="text-[11px] font-bold tracking-[0.18em] text-[#f3d78e] uppercase">
              RSVP Replies
            </p>
            <p className="font-serif-display mt-1.5 text-4xl font-bold text-[#fffaf2]">
              {stats?.totalResponses ?? 0}
            </p>
            <p className="mt-1 text-xs text-[#d1fae5]">
              {stats?.yesResponses ?? 0} Yes • {stats?.noResponses ?? 0} No
            </p>
          </div>
        </section>

        {/* Tab Switcher */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("guests")}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold tracking-wide transition ${
              activeTab === "guests"
                ? "bg-[#fffaf2] text-[#6e0d1e] shadow-sm"
                : "border border-white/20 bg-white/10 text-[#fff2cc]"
            }`}
          >
            <Users className="h-4 w-4" />
            Guest List ({records.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("share")}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold tracking-wide transition ${
              activeTab === "share"
                ? "bg-[#fffaf2] text-[#6e0d1e] shadow-sm"
                : "border border-white/20 bg-white/10 text-[#fff2cc]"
            }`}
          >
            <Link2 className="h-4 w-4" />
            WhatsApp Invite Links &amp; QR Codes
          </button>
        </div>

        {activeTab === "guests" ? (
          <section className="paper-card rounded-[24px] p-5 text-[#2d0a12] sm:p-7">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="relative min-w-[220px] flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8d5c66]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search guest name, contact, or note..."
                  className="w-full rounded-xl border border-[#d7c6ae] bg-white py-2.5 pr-4 pl-10 text-sm text-[#2b0710] outline-none focus:border-[#871124]"
                />
              </div>

              <div className="flex items-center gap-1.5">
                {(["all", "yes", "no"] as StatusFilter[]).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setStatusFilter(f)}
                    className={`rounded-full px-3.5 py-2 text-xs font-bold capitalize transition ${
                      statusFilter === f
                        ? "bg-[#871124] text-[#fffaf2]"
                        : "border border-[#d7c6ae] bg-white text-[#4f1b25]"
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {filteredRecords.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#d4c2a8] bg-[#fffaf2] py-12 text-center">
                <p className="font-serif-display text-2xl text-[#6e0d1e]">
                  {records.length === 0
                    ? "No RSVPs received yet"
                    : "No matching guests found"}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#e0d0b8] text-[11px] font-bold tracking-wider text-[#6e3a44] uppercase">
                      <th className="py-3 pr-4">Guest</th>
                      <th className="px-3 py-3">Coming?</th>
                      <th className="px-3 py-3">Adults (Veg / Non-Veg)</th>
                      <th className="px-3 py-3">Kids (Veg / Non-Veg)</th>
                      <th className="px-3 py-3">Total</th>
                      <th className="px-3 py-3">Note</th>
                      <th className="py-3 pl-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ece0ce]">
                    {filteredRecords.map((r) => (
                      <tr key={r.id} className="align-top">
                        <td className="py-3.5 pr-4">
                          <div className="font-bold text-[#4a0915]">
                            {r.name}
                          </div>
                          {r.contact && (
                            <div className="text-xs text-[#6f444c]">
                              {r.contact}
                            </div>
                          )}
                        </td>
                        <td className="px-3 py-3.5">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                              r.status === "yes"
                                ? "bg-[#dcfce7] text-[#134a31]"
                                : "bg-[#ffe4e6] text-[#871124]"
                            }`}
                          >
                            {r.status === "yes" ? "Yes" : "No"}
                          </span>
                        </td>
                        <td className="px-3 py-3.5 text-xs font-medium">
                          {r.status === "yes" ? (
                            <span>
                              <span className="text-[#134a31]">
                                {r.adultsVeg} Veg
                              </span>{" "}
                              /{" "}
                              <span className="text-[#871124]">
                                {r.adultsNonVeg} Non-Veg
                              </span>
                            </span>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="px-3 py-3.5 text-xs font-medium">
                          {r.status === "yes" ? (
                            <span>
                              <span className="text-[#134a31]">
                                {r.kidsVeg} Veg
                              </span>{" "}
                              /{" "}
                              <span className="text-[#871124]">
                                {r.kidsNonVeg} Non-Veg
                              </span>
                            </span>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="px-3 py-3.5 font-bold text-[#4a0915]">
                          {r.totalGuests}
                        </td>
                        <td className="max-w-[220px] px-3 py-3.5 text-xs text-[#542630]">
                          {r.message || "—"}
                        </td>
                        <td className="py-3.5 pl-3 text-right">
                          <button
                            type="button"
                            disabled={deletingId === r.id}
                            onClick={() => handleDelete(r.id, r.name)}
                            aria-label={`Delete RSVP for ${r.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#8c5a64] transition hover:bg-[#ffe4e6] hover:text-[#871124]"
                          >
                            {deletingId === r.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ) : (
          <section className="grid gap-6 lg:grid-cols-2">
            {/* Single Guest Personalizer + QR */}
            <div className="paper-card rounded-[24px] p-6 text-[#2d0a12] sm:p-7">
              <div className="mb-3 flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-[#134a31] uppercase">
                <QrCode className="h-4 w-4" />
                Personal Link &amp; Print QR Card
              </div>
              <h2 className="font-serif-display text-2xl font-bold text-[#6e0d1e]">
                Create a Custom WhatsApp Invite
              </h2>
              <div className="mt-4 space-y-4">
                <input
                  type="text"
                  value={singleGuest}
                  onChange={(e) => setSingleGuest(e.target.value)}
                  placeholder="Guest or Family Name (leave blank for universal link)"
                  className="w-full rounded-xl border border-[#d7c6ae] bg-white px-4 py-2.5 text-base text-[#2b0710] outline-none focus:border-[#871124] sm:text-sm"
                />
                <div className="rounded-xl border border-[#dfd0b8] bg-[#fffaf2] p-3.5">
                  <p className="break-all font-mono text-xs text-[#6e0d1e]">
                    {singleInviteUrl}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => copyText("single-url", singleInviteUrl)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#871124] px-3.5 py-1.5 text-xs font-semibold text-[#fffaf2]"
                    >
                      {copiedKey === "single-url" ? (
                        <Check className="h-3.5 w-3.5 text-[#f3d78e]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      {copiedKey === "single-url" ? "Copied!" : "Copy Link"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        copyText("single-msg", buildShareMessage(singleGuest))
                      }
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#134a31] px-3.5 py-1.5 text-xs font-semibold text-[#fff2cc]"
                    >
                      {copiedKey === "single-msg" ? "Copied!" : "Copy Text"}
                    </button>
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(
                        buildShareMessage(singleGuest)
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#25d366]/50 bg-[#e9fbf0] px-3.5 py-1.5 text-xs font-bold text-[#105b2d]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      WhatsApp
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
                {qrDataUrl && (
                  <div className="flex flex-col items-center gap-3 rounded-2xl border border-[#dfd0b8] bg-[#fffaf2] p-4 sm:flex-row">
                    <img
                      src={qrDataUrl}
                      alt="Invitation QR Code"
                      className="h-28 w-28 rounded-xl border border-[#e3d2bc]"
                    />
                    <a
                      href={qrDataUrl}
                      download={`manu-minu-xmas-${
                        formatNameToSlug(singleGuest) || "invite"
                      }.png`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#871124] px-3.5 py-1.5 text-xs font-bold text-[#871124] hover:bg-[#871124] hover:text-white"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download QR (.png)
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Bulk Generator */}
            <div className="paper-card rounded-[24px] p-6 text-[#2d0a12] sm:p-7">
              <div className="mb-3 flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-[#134a31] uppercase">
                <Link2 className="h-4 w-4" />
                Batch WhatsApp Sharing
              </div>
              <h2 className="font-serif-display text-2xl font-bold text-[#6e0d1e]">
                Bulk Guest Link Generator
              </h2>
              <textarea
                rows={4}
                value={bulkGuests}
                onChange={(e) => setBulkGuests(e.target.value)}
                className="mt-4 w-full rounded-xl border border-[#d7c6ae] bg-white p-3.5 text-base text-[#2b0710] outline-none focus:border-[#871124] sm:text-sm"
              />
              <div className="mt-4 max-h-64 space-y-2 overflow-y-auto">
                {parsedBulkGuests.map((guest, idx) => {
                  const url = buildInviteUrl(guest);
                  const msg = buildShareMessage(guest);
                  const key = `bulk-${idx}`;
                  return (
                    <div
                      key={`${guest}-${idx}`}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e3d2bc] bg-[#fffaf2] px-3.5 py-2.5"
                    >
                      <span className="text-sm font-bold text-[#4a0915]">
                        {guest}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => copyText(`${key}-url`, url)}
                          className="rounded-full border border-[#d4c2a8] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#6e0d1e]"
                        >
                          {copiedKey === `${key}-url` ? "Copied!" : "Link"}
                        </button>
                        <button
                          type="button"
                          onClick={() => copyText(`${key}-msg`, msg)}
                          className="rounded-full bg-[#134a31] px-2.5 py-1 text-[11px] font-semibold text-[#fff2cc]"
                        >
                          {copiedKey === `${key}-msg` ? "Copied!" : "WhatsApp Text"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
