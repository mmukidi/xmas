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
type StatusFilter = "all" | "attending" | "declined";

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
      color: { dark: "#5c0d1c", light: "#fffaf2" },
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
        r.email.toLowerCase().includes(q) ||
        r.guestNames.toLowerCase().includes(q) ||
        r.dietary.some((d) => d.toLowerCase().includes(q)) ||
        r.dietaryNotes.toLowerCase().includes(q) ||
        r.songRequest.toLowerCase().includes(q) ||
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
        <div className="paper-card w-full max-w-md rounded-[26px] p-8 text-[#2c0911]">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#6b0f20] text-[#faecc8]">
            <Lock className="h-5 w-5" />
          </div>
          <p className="text-center text-[11px] font-semibold tracking-[0.22em] text-[#8a1529] uppercase">
            Private Host Area
          </p>
          <h1 className="font-serif-display mt-1 text-center text-3xl font-semibold text-[#3f0713]">
            Host RSVP Dashboard
          </h1>
          <p className="mt-2 text-center text-xs leading-relaxed text-[#55685f]">
            Enter your host PIN to view guest responses, dietary notes, and
            generate personalized WhatsApp invite links &amp; QR codes.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="host-pin"
                className="mb-1.5 block text-xs font-semibold tracking-wider text-[#3a4f45] uppercase"
              >
                Host PIN
              </label>
              <input
                id="host-pin"
                type="password"
                required
                autoFocus
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Enter PIN (default: 2026)"
                className="w-full rounded-xl border border-[#d7c8ad] bg-[#fffdf8] px-4 py-3 text-base text-[#10241b] outline-none focus:border-[#0e291e] focus:ring-2 focus:ring-[#0e291e]/15 sm:text-sm"
              />
            </div>

            {authError && (
              <p className="rounded-xl border border-[#b9444e]/40 bg-[#fdf0f1] px-3.5 py-2.5 text-xs text-[#842029]">
                {authError}
              </p>
            )}

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#6b0f20] px-5 py-3.5 text-sm font-semibold text-[#fffaf2] transition hover:bg-[#8a1529]"
            >
              Unlock Dashboard
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5a6d64] hover:text-[#0e291e]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Return to Christmas Invitation
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Top Navigation */}
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#ebd197]/30 bg-[#2b060e]/90 px-6 py-4 backdrop-blur-md">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.2em] text-[#ebd197] uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                Host Dashboard
              </span>
              {stats?.backend && (
                <span className="rounded-full border border-[#d6b267]/35 bg-[#153a2b] px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-[#f3dfb0] uppercase">
                  {stats.backend}
                </span>
              )}
            </div>
            <h1 className="font-serif-display mt-0.5 text-2xl font-semibold text-[#fcf9f2] sm:text-3xl">
              {EVENT_CONFIG.title}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-[#d7e3dd] transition hover:bg-white/10"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              View Invite
            </Link>
            <button
              type="button"
              onClick={fetchRsvps}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#d6b267]/35 bg-[#153a2b] px-3.5 py-2 text-xs font-medium text-[#f5e3ba] transition hover:bg-[#1c4a37]"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
              Refresh
            </button>
            <button
              type="button"
              onClick={() => downloadRsvpsCsv(records)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#d6b267] px-4 py-2 text-xs font-semibold text-[#0b1f17] transition hover:bg-[#e5c47c]"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-[#c5d4cc] transition hover:bg-white/10"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </header>

        {/* Live Metrics */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#ebd197]/35 bg-[#380812]/90 p-5">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-[#ebd197] uppercase">
              Total Headcount
            </p>
            <p className="font-serif-display mt-2 text-4xl font-semibold text-[#fcf9f2]">
              {stats?.totalHeadcount ?? 0}
            </p>
            <p className="mt-1 text-xs text-[#a5bbb0]">
              Confirmed guests attending
            </p>
          </div>

          <div className="rounded-2xl border border-[#ebd197]/22 bg-[#28050d]/85 p-5">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-[#a5bbb0] uppercase">
              Accepted Parties
            </p>
            <p className="font-serif-display mt-2 text-4xl font-semibold text-[#90e0b2]">
              {stats?.attendingResponses ?? 0}
            </p>
            <p className="mt-1 text-xs text-[#a5bbb0]">
              Out of {stats?.totalResponses ?? 0} total replies
            </p>
          </div>

          <div className="rounded-2xl border border-[#ebd197]/22 bg-[#28050d]/85 p-5">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-[#a5bbb0] uppercase">
              Declined
            </p>
            <p className="font-serif-display mt-2 text-4xl font-semibold text-[#f1a8ae]">
              {stats?.declinedResponses ?? 0}
            </p>
            <p className="mt-1 text-xs text-[#a5bbb0]">Sending holiday love</p>
          </div>

          <div className="rounded-2xl border border-[#ebd197]/22 bg-[#28050d]/85 p-5">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-[#a5bbb0] uppercase">
              Dietary Summary
            </p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {stats && Object.keys(stats.dietaryCounts).length > 0 ? (
                Object.entries(stats.dietaryCounts).map(([label, count]) => (
                  <span
                    key={label}
                    className="rounded-full border border-[#d6b267]/35 bg-[#153a2b] px-2.5 py-0.5 text-[11px] font-medium text-[#f5e3ba]"
                  >
                    {label}: {count}
                  </span>
                ))
              ) : (
                <span className="text-xs text-[#8ea59a]">
                  No dietary tags yet
                </span>
              )}
            </div>
          </div>
        </section>

        {/* Tab Switcher */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("guests")}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold tracking-wide transition ${
              activeTab === "guests"
                ? "bg-[#faf4e8] text-[#0d271c] shadow-sm"
                : "border border-white/15 bg-white/5 text-[#cfe0d7] hover:bg-white/10"
            }`}
          >
            <Users className="h-4 w-4" />
            Guest List ({records.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("share")}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold tracking-wide transition ${
              activeTab === "share"
                ? "bg-[#faf4e8] text-[#0d271c] shadow-sm"
                : "border border-white/15 bg-white/5 text-[#cfe0d7] hover:bg-white/10"
            }`}
          >
            <Link2 className="h-4 w-4" />
            WhatsApp Invite Links &amp; QR Codes
          </button>
        </div>

        {activeTab === "guests" ? (
          <section className="paper-card rounded-[24px] p-5 text-[#14281f] sm:p-7">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="relative min-w-[220px] flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#73857c]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search guest, email, dietary note, or song..."
                  className="w-full rounded-xl border border-[#d7c8ad] bg-[#fffdf8] py-2.5 pr-4 pl-10 text-sm text-[#10241b] outline-none focus:border-[#0e291e]"
                />
              </div>

              <div className="flex items-center gap-1.5">
                {(["all", "attending", "declined"] as StatusFilter[]).map(
                  (f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setStatusFilter(f)}
                      className={`rounded-full px-3.5 py-2 text-xs font-semibold capitalize transition ${
                        statusFilter === f
                          ? "bg-[#0e291e] text-[#faf4e8]"
                          : "border border-[#d7c8ad] bg-[#fffdf8] text-[#354a40] hover:border-[#b88e3d]"
                      }`}
                    >
                      {f}
                    </button>
                  )
                )}
              </div>
            </div>

            {filteredRecords.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#d4c4a6] bg-[#fcfaf4] py-12 text-center">
                <p className="font-serif-display text-2xl text-[#0e291e]">
                  {records.length === 0
                    ? "No RSVPs received yet"
                    : "No matching guests found"}
                </p>
                <p className="mt-1 text-xs text-[#61736a]">
                  {records.length === 0
                    ? "Share your WhatsApp invitation link from the next tab to start collecting responses."
                    : "Try clearing your search or status filter."}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#dfd2ba] text-[11px] font-semibold tracking-wider text-[#66786f] uppercase">
                      <th className="py-3 pr-4">Guest</th>
                      <th className="px-3 py-3">Status</th>
                      <th className="px-3 py-3">Party</th>
                      <th className="px-3 py-3">Dietary &amp; Song</th>
                      <th className="px-3 py-3">Holiday Note</th>
                      <th className="py-3 pl-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ebe0cc]">
                    {filteredRecords.map((r) => (
                      <tr key={r.id} className="align-top">
                        <td className="py-4 pr-4">
                          <div className="font-semibold text-[#0e291e]">
                            {r.name}
                          </div>
                          <div className="text-xs text-[#5d7067]">
                            {r.email}
                          </div>
                          {r.invitedAs && (
                            <div className="mt-0.5 text-[11px] text-[#8f6b25]">
                              Invited as: {r.invitedAs}
                            </div>
                          )}
                        </td>
                        <td className="px-3 py-4">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                              r.status === "attending"
                                ? "bg-[#dff2e7] text-[#114b31]"
                                : "bg-[#f6e0e2] text-[#7a1e27]"
                            }`}
                          >
                            {r.status === "attending"
                              ? "Attending"
                              : "Declined"}
                          </span>
                        </td>
                        <td className="px-3 py-4">
                          <div className="font-semibold text-[#0e291e]">
                            {r.guestsCount}
                          </div>
                          {r.guestNames && (
                            <div className="mt-0.5 max-w-[180px] text-xs text-[#54675e]">
                              + {r.guestNames}
                            </div>
                          )}
                        </td>
                        <td className="px-3 py-4">
                          {r.dietary.length > 0 && (
                            <div className="mb-1 flex flex-wrap gap-1">
                              {r.dietary.map((d) => (
                                <span
                                  key={d}
                                  className="rounded-full bg-[#f0e5cf] px-2 py-0.5 text-[11px] font-medium text-[#6e5018]"
                                >
                                  {d}
                                </span>
                              ))}
                            </div>
                          )}
                          {r.dietaryNotes && (
                            <p className="text-xs text-[#4b5e55]">
                              {r.dietaryNotes}
                            </p>
                          )}
                          {r.songRequest && (
                            <p className="mt-1 text-xs text-[#7c5c1f]">
                              🎵 {r.songRequest}
                            </p>
                          )}
                          {r.dietary.length === 0 &&
                            !r.dietaryNotes &&
                            !r.songRequest && (
                              <span className="text-xs text-[#8f9f97]">—</span>
                            )}
                        </td>
                        <td className="max-w-[240px] px-3 py-4 text-xs leading-relaxed text-[#394d43]">
                          {r.message || (
                            <span className="text-[#8f9f97]">—</span>
                          )}
                        </td>
                        <td className="py-4 pl-3 text-right">
                          <button
                            type="button"
                            disabled={deletingId === r.id}
                            onClick={() => handleDelete(r.id, r.name)}
                            aria-label={`Delete RSVP for ${r.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#7d8d85] transition hover:bg-[#fbe8ea] hover:text-[#8c1f29] disabled:opacity-40"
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
            {/* Single Guest Personalizer + QR Code */}
            <div className="paper-card rounded-[24px] p-6 text-[#14281f] sm:p-7">
              <div className="mb-4 flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-[#8f6b25] uppercase">
                <QrCode className="h-4 w-4" />
                Personal Link &amp; Print QR Card
              </div>
              <h2 className="font-serif-display text-2xl font-semibold text-[#0d271c]">
                Create a Custom WhatsApp Invite
              </h2>
              <p className="mt-1 text-xs text-[#596b62]">
                Personalized links greet each guest by name on the velvet curtain
                cover and pre-fill their RSVP form automatically.
              </p>

              <div className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="single-guest"
                    className="mb-1.5 block text-xs font-semibold tracking-wider text-[#3a4f45] uppercase"
                  >
                    Guest or Family Name (leave blank for universal link)
                  </label>
                  <input
                    id="single-guest"
                    type="text"
                    value={singleGuest}
                    onChange={(e) => setSingleGuest(e.target.value)}
                    placeholder="e.g. Sarah & Alex"
                    className="w-full rounded-xl border border-[#d7c8ad] bg-[#fffdf8] px-4 py-2.5 text-base text-[#10241b] outline-none focus:border-[#0e291e] sm:text-sm"
                  />
                </div>

                <div className="rounded-xl border border-[#dfd2ba] bg-[#fcfaf4] p-3.5">
                  <p className="text-[11px] font-semibold tracking-wider text-[#74857c] uppercase">
                    Personalized URL
                  </p>
                  <p className="mt-1 break-all font-mono text-xs text-[#0e291e]">
                    {singleInviteUrl}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => copyText("single-url", singleInviteUrl)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#0e291e] px-3.5 py-1.5 text-xs font-semibold text-[#faf4e8] transition hover:bg-[#184130]"
                    >
                      {copiedKey === "single-url" ? (
                        <Check className="h-3.5 w-3.5 text-[#ebd197]" />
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
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#cfa85b] bg-[#f7efe0] px-3.5 py-1.5 text-xs font-semibold text-[#0e291e] transition hover:bg-[#efe1c5]"
                    >
                      {copiedKey === "single-msg" ? (
                        <Check className="h-3.5 w-3.5 text-[#0e291e]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      {copiedKey === "single-msg"
                        ? "Copied Message!"
                        : "Copy Invite Text"}
                    </button>

                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(
                        buildShareMessage(singleGuest)
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#25d366]/45 bg-[#e9fbf0] px-3.5 py-1.5 text-xs font-semibold text-[#105b2d] transition hover:bg-[#d8f6e3]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      WhatsApp
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>

                {qrDataUrl && (
                  <div className="flex flex-col items-center gap-3 rounded-2xl border border-[#dfd2ba] bg-[#fcfaf4] p-5 text-center sm:flex-row sm:text-left">
                    <img
                      src={qrDataUrl}
                      alt={`QR code for ${singleGuest || "invitation"}`}
                      className="h-32 w-32 rounded-xl border border-[#e3d5bc] bg-[#fcf9f2] p-1"
                    />
                    <div className="space-y-2">
                      <p className="font-serif-display text-lg font-semibold text-[#0d271c]">
                        Printable QR Code
                      </p>
                      <p className="text-xs leading-relaxed text-[#54675e]">
                        Drop this crisp QR image onto a physical Christmas card
                        so guests can scan to open &amp; RSVP.
                      </p>
                      <a
                        href={qrDataUrl}
                        download={`xmas-invite-${
                          formatNameToSlug(singleGuest) || "universal"
                        }.png`}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#0e291e] px-3.5 py-1.5 text-xs font-semibold text-[#0e291e] transition hover:bg-[#0e291e] hover:text-[#faf4e8]"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download QR (.png)
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Bulk Guest Link Generator */}
            <div className="paper-card rounded-[24px] p-6 text-[#14281f] sm:p-7">
              <div className="mb-4 flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-[#8f6b25] uppercase">
                <Link2 className="h-4 w-4" />
                Batch Sharing
              </div>
              <h2 className="font-serif-display text-2xl font-semibold text-[#0d271c]">
                Bulk WhatsApp Link Generator
              </h2>
              <p className="mt-1 text-xs text-[#596b62]">
                Paste one guest or family name per line to generate ready-to-send
                personalized links &amp; WhatsApp messages.
              </p>

              <textarea
                rows={4}
                value={bulkGuests}
                onChange={(e) => setBulkGuests(e.target.value)}
                placeholder={"Sarah & Alex\nThe Patel Family\nDavid Chen"}
                className="mt-4 w-full rounded-xl border border-[#d7c8ad] bg-[#fffdf8] p-3.5 text-base text-[#10241b] outline-none focus:border-[#0e291e] sm:text-sm"
              />

              <div className="mt-4 max-h-72 space-y-2.5 overflow-y-auto pr-1">
                {parsedBulkGuests.map((guest, idx) => {
                  const url = buildInviteUrl(guest);
                  const msg = buildShareMessage(guest);
                  const key = `bulk-${idx}`;
                  return (
                    <div
                      key={`${guest}-${idx}`}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e3d5bc] bg-[#fcfaf4] px-4 py-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-[#0e291e]">
                          {guest}
                        </p>
                        <p className="truncate font-mono text-[11px] text-[#64766d]">
                          {url}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => copyText(`${key}-url`, url)}
                          className="rounded-full border border-[#d4c3a4] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0e291e] hover:bg-[#f4ebd8]"
                        >
                          {copiedKey === `${key}-url` ? "Copied!" : "Link"}
                        </button>
                        <button
                          type="button"
                          onClick={() => copyText(`${key}-msg`, msg)}
                          className="rounded-full bg-[#0e291e] px-2.5 py-1 text-[11px] font-semibold text-[#faf4e8] hover:bg-[#194332]"
                        >
                          {copiedKey === `${key}-msg` ? "Copied!" : "Message"}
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
