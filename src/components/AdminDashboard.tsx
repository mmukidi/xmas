"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import {
  ArrowLeft,
  BarChart3,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Eye,
  Globe,
  Image as ImageIcon,
  Leaf,
  Link2,
  Loader2,
  Lock,
  LogOut,
  MessageCircle,
  QrCode,
  RefreshCw,
  Search,
  Share2,
  Smartphone,
  Trash2,
  UserCheck,
  UserX,
  Users,
  Utensils,
} from "lucide-react";
import { EVENT_CONFIG, formatNameToSlug } from "@/config/event";
import { BASE_PATH } from "@/lib/assets";
import {
  clearAllData,
  computeRsvpStats,
  downloadRsvpsCsv,
  downloadVisitsCsv,
  findMatchingRsvpForVisit,
  isHostUnlocked,
  listRsvpRecords,
  listVisitRecords,
  lockHost,
  removeRsvpRecord,
  unlockHost,
} from "@/lib/client-rsvp";
import { generatePersonalizedInviteCard } from "@/lib/invite-card";
import type { RsvpRecord, RsvpStats, VisitRecord } from "@/lib/types";

type ActiveTab = "summary" | "rsvps" | "opens" | "share";
type StatusFilter = "all" | "yes" | "no";
type OpenFilter = "all" | "pending";

function formatTimestamp(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function AdminDashboard() {
  const [authenticated, setAuthenticated] = useState(false);
  const [pin, setPin] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);

  const [records, setRecords] = useState<RsvpRecord[]>([]);
  const [visits, setVisits] = useState<VisitRecord[]>([]);
  const [stats, setStats] = useState<RsvpStats | null>(null);
  const [loading, setLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<ActiveTab>("summary");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [openFilter, setOpenFilter] = useState<OpenFilter>("all");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [baseUrl, setBaseUrl] = useState("");
  const [singleGuest, setSingleGuest] = useState("Sarah & Alex");
  const [bulkGuests, setBulkGuests] = useState(
    "Sarah & Alex\nThe Patel Family\nDavid Chen"
  );
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [cardPreviewUrl, setCardPreviewUrl] = useState<string>("");
  const [cardBlob, setCardBlob] = useState<Blob | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    setAuthenticated(isHostUnlocked());
    setBaseUrl(`${window.location.origin}${BASE_PATH}`);
  }, []);

  const fetchAllData = useCallback(async () => {
    setLoading(true);
    try {
      const [rsvpList, visitList] = await Promise.all([
        listRsvpRecords(),
        listVisitRecords(),
      ]);
      setRecords(rsvpList);
      setVisits(visitList);
      setStats(computeRsvpStats(rsvpList, visitList));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authenticated) {
      fetchAllData();
    }
  }, [authenticated, fetchAllData]);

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
      color: { dark: "#7f1123", light: "#ffffff" },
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
      // Ignore clipboard restriction
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!unlockHost(pin)) {
      setAuthError("Incorrect Host PIN. Please try again.");
      return;
    }
    setAuthenticated(true);
    setPin("");
  };

  const handleLogout = () => {
    lockHost();
    setAuthenticated(false);
    setRecords([]);
    setVisits([]);
    setStats(null);
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Remove RSVP from ${name}?`)) return;
    setDeletingId(id);
    try {
      await removeRsvpRecord(id);
      await fetchAllData();
    } finally {
      setDeletingId(null);
    }
  };

  const comingList = useMemo(
    () => records.filter((r) => r.status === "yes"),
    [records]
  );
  const notComingList = useMemo(
    () => records.filter((r) => r.status === "no"),
    [records]
  );

  const allergyNotes = useMemo(
    () =>
      comingList
        .filter((r) => r.allergies && r.allergies.trim().length > 0)
        .map((r) => ({ id: r.id, name: r.name, allergies: r.allergies.trim() })),
    [comingList]
  );

  const buildFoodOrderSummaryText = () => {
    const aVeg = stats?.adultsVeg ?? 0;
    const aNonVeg = stats?.adultsNonVeg ?? 0;
    const kVeg = stats?.kidsVeg ?? 0;
    const kNonVeg = stats?.kidsNonVeg ?? 0;
    const tAdults = stats?.totalAdults ?? 0;
    const tKids = stats?.totalKids ?? 0;
    const tVeg = stats?.totalVeg ?? 0;
    const tNonVeg = stats?.totalNonVeg ?? 0;
    const total = stats?.totalHeadcount ?? 0;
    const allergyLine =
      allergyNotes.length > 0
        ? allergyNotes.map((a) => `${a.name}: ${a.allergies}`).join("; ")
        : "None reported";
    return [
      "🎄 Christmas at Minu & Manu's — Food Order Summary (Dec 25)",
      `• Adults Vegetarian: ${aVeg}`,
      `• Adults Non-Veg: ${aNonVeg} (Total Adults: ${tAdults})`,
      `• Kids Vegetarian: ${kVeg}`,
      `• Kids Non-Veg: ${kNonVeg} (Total Kids: ${tKids})`,
      `• Overall Split: ${tVeg} Veg / ${tNonVeg} Non-Veg`,
      `• Grand Total Coming: ${total} Guests (${comingList.length} Parties)`,
      `• Food Allergies: ${allergyLine}`,
    ].join("\n");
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

  const filteredTotals = useMemo(() => {
    return filteredRecords.reduce(
      (acc, r) => {
        if (r.status === "yes") {
          acc.adultsVeg += Number(r.adultsVeg) || 0;
          acc.adultsNonVeg += Number(r.adultsNonVeg) || 0;
          acc.kidsVeg += Number(r.kidsVeg) || 0;
          acc.kidsNonVeg += Number(r.kidsNonVeg) || 0;
          acc.totalGuests += Number(r.totalGuests) || 0;
        }
        return acc;
      },
      { adultsVeg: 0, adultsNonVeg: 0, kidsVeg: 0, kidsNonVeg: 0, totalGuests: 0 }
    );
  }, [filteredRecords]);

  const enrichedVisits = useMemo(() => {
    return visits
      .map((visit) => {
        const matchedRsvp = findMatchingRsvpForVisit(visit, records);
        return { visit, matchedRsvp };
      })
      .filter(({ matchedRsvp }) =>
        openFilter === "pending" ? !matchedRsvp : true
      );
  }, [visits, records, openFilter]);

  const parsedBulkGuests = useMemo(
    () =>
      bulkGuests
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
    [bulkGuests]
  );

  useEffect(() => {
    let active = true;
    generatePersonalizedInviteCard(singleGuest)
      .then(({ dataUrl, blob }) => {
        if (active) {
          setCardPreviewUrl(dataUrl);
          setCardBlob(blob);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [singleGuest]);

  const handleClearAllData = async () => {
    if (
      !window.confirm(
        `Clear all ${records.length} saved RSVPs and ${visits.length} link-open logs from Google Firebase and this browser? This resets all counts to 0.`
      )
    ) {
      return;
    }
    setLoading(true);
    try {
      await clearAllData(records, visits);
      await fetchAllData();
    } finally {
      setLoading(false);
    }
  };

  const handleShareCardAndLink = async () => {
    const shareText = buildShareMessage(singleGuest);
    const shareUrl = buildInviteUrl(singleGuest);
    const slug = formatNameToSlug(singleGuest) || "invite";
    if (cardBlob && typeof navigator !== "undefined" && navigator.share) {
      const file = new File([cardBlob], `minu-manu-invite-${slug}.png`, {
        type: "image/png",
      });
      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({
            title: singleGuest.trim()
              ? `Christmas Invite for ${singleGuest.trim()}`
              : EVENT_CONFIG.title,
            text: shareText,
            files: [file],
          });
          return;
        } catch {
          // User cancelled or unsupported; fall through to download + copy
        }
      }
    }
    if (cardPreviewUrl) {
      const link = document.createElement("a");
      link.download = `minu-manu-invite-${slug}.png`;
      link.href = cardPreviewUrl;
      link.click();
    }
    await copyText("single-card", shareText);
    if (!cardPreviewUrl) {
      window.open(
        `https://wa.me/?text=${encodeURIComponent(shareText || shareUrl)}`,
        "_blank",
        "noopener,noreferrer"
      );
    }
  };

  const handleDownloadBulkCard = async (guest: string) => {
    const { dataUrl } = await generatePersonalizedInviteCard(guest);
    if (!dataUrl) return;
    const link = document.createElement("a");
    link.download = `minu-manu-invite-${formatNameToSlug(guest) || "guest"}.png`;
    link.href = dataUrl;
    link.click();
  };

  /* === HIGH-CONTRAST LOGIN SCREEN === */
  if (!authenticated) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#2c0406] px-4 py-12 font-sans text-slate-900">
        <div className="w-full max-w-md rounded-3xl border-2 border-[#f3d78e] bg-white p-8 shadow-2xl">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#c4121d] text-white shadow-md">
            <Lock className="h-6 w-6" />
          </div>
          <p className="text-center text-xs font-bold tracking-widest text-[#134a31] uppercase">
            Minu &amp; Manu Host Portal
          </p>
          <h1 className="mt-1 text-center text-2xl font-extrabold text-slate-900">
            Christmas Party Dashboard
          </h1>
          <p className="mt-2 text-center text-sm text-slate-600">
            Sign in to view Adults &amp; Kids Veg/Non-Veg totals, RSVPed guests,
            and everyone who opened your invitation link.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="host-pin"
                className="mb-1.5 block text-xs font-bold tracking-wide text-slate-700 uppercase"
              >
                Host Password / PIN
              </label>
              <input
                id="host-pin"
                type="password"
                required
                autoFocus
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Enter Host PIN"
                className="w-full rounded-xl border-2 border-slate-300 bg-slate-50 px-4 py-3 text-base font-medium text-slate-900 outline-none placeholder:text-slate-400 focus:border-[#871124] focus:bg-white"
              />
            </div>

            {authError && (
              <p className="rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800">
                {authError}
              </p>
            )}

            <button
              type="submit"
              className="flex w-full items-center justify-center rounded-xl bg-[#871124] px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-[#a6172d]"
            >
              Unlock Host Dashboard
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#134a31] hover:underline"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Invitation
            </Link>
          </div>
        </div>
      </div>
    );
  }

  /* === HIGH-CONTRAST HOST DASHBOARD === */
  return (
    <div className="min-h-screen bg-[#1f050b] px-4 py-6 font-sans text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#f3d78e]/45 bg-white px-6 py-5 shadow-xl">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#871124] px-3 py-0.5 text-[11px] font-bold tracking-wider text-white uppercase">
                Host Dashboard
              </span>
              {stats?.backend && (
                <span className="rounded-full bg-[#134a31] px-3 py-0.5 text-[11px] font-bold tracking-wider text-white uppercase">
                  {stats.backend}
                </span>
              )}
            </div>
            <h1 className="mt-1.5 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Minu &amp; Manu&apos;s Christmas Party — Dec 25
            </h1>
            <p className="text-xs font-medium text-slate-600">
              104 Corapeake Way, Apex, NC 27539 • 4:00 PM – 11:00 PM EST
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-800 transition hover:bg-slate-100"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              View Invite
            </Link>
            <button
              type="button"
              onClick={fetchAllData}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#134a31] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#196140]"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
              Refresh
            </button>
            <button
              type="button"
              onClick={() => downloadRsvpsCsv(records)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#c4121d] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#df1b27]"
            >
              <Download className="h-3.5 w-3.5" />
              Export RSVPs CSV
            </button>
            <button
              type="button"
              onClick={handleClearAllData}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-800 transition hover:bg-rose-100"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear Data
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </header>

        {/* Overall KPI Summary Strip */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-2xl border-l-4 border-[#871124] bg-white p-5 shadow-md">
            <p className="text-xs font-bold tracking-wider text-slate-500 uppercase">
              Total Coming
            </p>
            <p className="mt-1 text-3xl font-extrabold text-slate-900">
              {stats?.totalHeadcount ?? 0}
            </p>
            <p className="mt-1 text-xs font-semibold text-slate-600">
              {stats?.totalAdults ?? 0} Adults • {stats?.totalKids ?? 0} Kids
            </p>
          </div>

          <div className="rounded-2xl border-l-4 border-[#134a31] bg-white p-5 shadow-md">
            <p className="inline-flex items-center gap-1 text-xs font-bold tracking-wider text-[#134a31] uppercase">
              <Leaf className="h-3.5 w-3.5" />
              Vegetarian Total
            </p>
            <p className="mt-1 text-3xl font-extrabold text-[#0f422b]">
              {stats?.totalVeg ?? 0}
            </p>
            <p className="mt-1 text-xs font-semibold text-slate-600">
              {stats?.adultsVeg ?? 0} Adults • {stats?.kidsVeg ?? 0} Kids
            </p>
          </div>

          <div className="rounded-2xl border-l-4 border-[#b01831] bg-white p-5 shadow-md">
            <p className="inline-flex items-center gap-1 text-xs font-bold tracking-wider text-[#871124] uppercase">
              <Utensils className="h-3.5 w-3.5" />
              Non-Veg Total
            </p>
            <p className="mt-1 text-3xl font-extrabold text-[#7d0f21]">
              {stats?.totalNonVeg ?? 0}
            </p>
            <p className="mt-1 text-xs font-semibold text-slate-600">
              {stats?.adultsNonVeg ?? 0} Adults • {stats?.kidsNonVeg ?? 0} Kids
            </p>
          </div>

          <div className="rounded-2xl border-l-4 border-emerald-600 bg-white p-5 shadow-md">
            <p className="text-xs font-bold tracking-wider text-slate-500 uppercase">
              RSVP Parties
            </p>
            <p className="mt-1 text-3xl font-extrabold text-slate-900">
              {stats?.totalResponses ?? 0}
            </p>
            <p className="mt-1 text-xs font-semibold">
              <span className="text-emerald-700">
                {stats?.yesResponses ?? 0} Coming
              </span>{" "}
              •{" "}
              <span className="text-rose-700">
                {stats?.noResponses ?? 0} Not Coming
              </span>
            </p>
          </div>

          <div className="rounded-2xl border-l-4 border-amber-500 bg-white p-5 shadow-md">
            <p className="inline-flex items-center gap-1 text-xs font-bold tracking-wider text-amber-700 uppercase">
              <Eye className="h-3.5 w-3.5" />
              Link Opens
            </p>
            <p className="mt-1 text-3xl font-extrabold text-slate-900">
              {stats?.totalOpens ?? 0}
            </p>
            <p className="mt-1 text-xs font-bold text-amber-700">
              {stats?.openedNotRsvpedCount ?? 0} Opened, Not RSVPed Yet
            </p>
          </div>
        </section>

        {/* 4 Dedicated Navigation Tabs */}
        <nav
          aria-label="Dashboard sections"
          className="flex flex-wrap items-center gap-2"
        >
          {[
            {
              id: "summary" as const,
              label: "Overall Summary",
              icon: BarChart3,
            },
            {
              id: "rsvps" as const,
              label: `RSVPed Guests (${records.length})`,
              icon: Users,
            },
            {
              id: "opens" as const,
              label: `Link Opens & Pending (${visits.length})`,
              icon: Eye,
            },
            {
              id: "share" as const,
              label: "WhatsApp Links & QR",
              icon: Link2,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                  active
                    ? "bg-[#f3d78e] text-[#2b050b] shadow-md"
                    : "bg-white/15 text-white hover:bg-white/25"
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* === TAB 1: OVERALL SUMMARY (FULL ADULTS & KIDS × VEG & NON-VEG + COMING VS NOT COMING) === */}
        {activeTab === "summary" && (
          <div className="space-y-6">
            {/* Food Ordering Split: 4 Prominent Buckets + Matrix Table */}
            <section className="rounded-2xl bg-white p-6 shadow-xl">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">
                    Food Order &amp; Headcount Breakdown
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Exact split of Adults &amp; Kids across Vegetarian and Non-Veg
                    so you can order food accurately.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    copyText("food-order-summary", buildFoodOrderSummaryText())
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#134a31] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#196140]"
                >
                  {copiedKey === "food-order-summary" ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copiedKey === "food-order-summary"
                    ? "Copied Food Summary!"
                    : "Copy Food Order Summary"}
                </button>
              </div>

              {/* 4 Dedicated Catering Buckets */}
              <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
                <div className="rounded-2xl border-2 border-[#134a31]/30 bg-[#f2fbf6] p-4">
                  <p className="text-xs font-extrabold tracking-wider text-[#134a31] uppercase">
                    🌿 Adults — Veg
                  </p>
                  <p
                    data-testid="stat-adults-veg"
                    className="mt-1 text-3xl font-extrabold text-[#0c3a25]"
                  >
                    {stats?.adultsVeg ?? 0}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-slate-600">
                    Adult vegetarian plates
                  </p>
                </div>

                <div className="rounded-2xl border-2 border-[#c4121d]/30 bg-[#fff3f4] p-4">
                  <p className="text-xs font-extrabold tracking-wider text-[#b8111b] uppercase">
                    🍗 Adults — Non-Veg
                  </p>
                  <p
                    data-testid="stat-adults-nonveg"
                    className="mt-1 text-3xl font-extrabold text-[#8e0d15]"
                  >
                    {stats?.adultsNonVeg ?? 0}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-slate-600">
                    Adult non-veg plates
                  </p>
                </div>

                <div className="rounded-2xl border-2 border-emerald-600/30 bg-emerald-50/75 p-4">
                  <p className="text-xs font-extrabold tracking-wider text-emerald-800 uppercase">
                    🌿 Kids — Veg
                  </p>
                  <p
                    data-testid="stat-kids-veg"
                    className="mt-1 text-3xl font-extrabold text-emerald-950"
                  >
                    {stats?.kidsVeg ?? 0}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-slate-600">
                    Kids vegetarian plates
                  </p>
                </div>

                <div className="rounded-2xl border-2 border-rose-600/30 bg-rose-50/75 p-4">
                  <p className="text-xs font-extrabold tracking-wider text-rose-800 uppercase">
                    🍗 Kids — Non-Veg
                  </p>
                  <p
                    data-testid="stat-kids-nonveg"
                    className="mt-1 text-3xl font-extrabold text-rose-950"
                  >
                    {stats?.kidsNonVeg ?? 0}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-slate-600">
                    Kids non-veg plates
                  </p>
                </div>
              </div>

              <div className="mt-5 overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b-2 border-slate-200 bg-slate-50 text-[11px] font-extrabold tracking-wider text-slate-700 uppercase sm:text-xs">
                      <th className="px-2 py-2.5 sm:px-4 sm:py-3">Group</th>
                      <th className="px-2 py-2.5 whitespace-nowrap text-[#134a31] sm:px-4 sm:py-3">
                        🌿 Veg
                      </th>
                      <th className="px-2 py-2.5 whitespace-nowrap text-[#b8111b] sm:px-4 sm:py-3">
                        🍗 Non-Veg
                      </th>
                      <th className="px-2 py-2.5 whitespace-nowrap text-slate-900 sm:px-4 sm:py-3">
                        Total
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-semibold">
                    <tr>
                      <td className="px-2 py-3 text-slate-900 sm:px-4 sm:py-3.5">
                        Adults
                      </td>
                      <td className="px-2 py-3 text-base font-bold text-[#134a31] sm:px-4 sm:py-3.5 sm:text-lg">
                        {stats?.adultsVeg ?? 0}
                      </td>
                      <td className="px-2 py-3 text-base font-bold text-[#b8111b] sm:px-4 sm:py-3.5 sm:text-lg">
                        {stats?.adultsNonVeg ?? 0}
                      </td>
                      <td className="px-2 py-3 whitespace-nowrap text-base font-extrabold text-slate-900 sm:px-4 sm:py-3.5 sm:text-lg">
                        {stats?.totalAdults ?? 0} Adults
                      </td>
                    </tr>
                    <tr>
                      <td className="px-2 py-3 text-slate-900 sm:px-4 sm:py-3.5">
                        Kids
                      </td>
                      <td className="px-2 py-3 text-base font-bold text-[#134a31] sm:px-4 sm:py-3.5 sm:text-lg">
                        {stats?.kidsVeg ?? 0}
                      </td>
                      <td className="px-2 py-3 text-base font-bold text-[#b8111b] sm:px-4 sm:py-3.5 sm:text-lg">
                        {stats?.kidsNonVeg ?? 0}
                      </td>
                      <td className="px-2 py-3 whitespace-nowrap text-base font-extrabold text-slate-900 sm:px-4 sm:py-3.5 sm:text-lg">
                        {stats?.totalKids ?? 0} Kids
                      </td>
                    </tr>
                    <tr className="bg-amber-50/80">
                      <td className="px-2 py-3.5 font-extrabold text-slate-900 sm:px-4 sm:py-4">
                        TOTAL
                      </td>
                      <td className="px-2 py-3.5 whitespace-nowrap text-base font-extrabold text-[#134a31] sm:px-4 sm:py-4 sm:text-xl">
                        {stats?.totalVeg ?? 0} Veg
                      </td>
                      <td className="px-2 py-3.5 whitespace-nowrap text-base font-extrabold text-[#b8111b] sm:px-4 sm:py-4 sm:text-xl">
                        {stats?.totalNonVeg ?? 0} Non-Veg
                      </td>
                      <td className="px-2 py-3.5 whitespace-nowrap text-base font-extrabold text-slate-900 sm:px-4 sm:py-4 sm:text-2xl">
                        {stats?.totalHeadcount ?? 0} Guests
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Food Allergies Summary for Catering */}
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs">
                <span className="font-extrabold tracking-wide text-amber-900 uppercase">
                  Food Allergies Reported ({allergyNotes.length}):
                </span>{" "}
                {allergyNotes.length === 0 ? (
                  <span className="font-medium text-amber-900/80">
                    None reported yet.
                  </span>
                ) : (
                  <span className="font-semibold text-amber-950">
                    {allergyNotes
                      .map((a) => `${a.name} (${a.allergies})`)
                      .join(" • ")}
                  </span>
                )}
              </div>
            </section>

            {/* Coming vs Not Coming Side-by-Side */}
            <div className="grid gap-6 md:grid-cols-2">
              <section className="rounded-2xl bg-white p-6 shadow-xl">
                <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
                  <h3 className="inline-flex items-center gap-2 text-lg font-extrabold text-[#134a31]">
                    <UserCheck className="h-5 w-5" />
                    Who Is Coming ({comingList.length} Parties •{" "}
                    {stats?.totalHeadcount ?? 0} Guests)
                  </h3>
                </div>
                {comingList.length === 0 ? (
                  <p className="py-6 text-center text-sm text-slate-500">
                    No confirmed guests yet.
                  </p>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {comingList.map((r) => (
                      <li
                        key={r.id}
                        className="flex flex-wrap items-center justify-between gap-2 py-3"
                      >
                        <div>
                          <p className="font-bold text-slate-900">{r.name}</p>
                          <p className="text-xs text-slate-600">
                            Adults: {r.adultsVeg} Veg / {r.adultsNonVeg} Non-Veg
                            {" • "}Kids: {r.kidsVeg} Veg / {r.kidsNonVeg}{" "}
                            Non-Veg
                          </p>
                        </div>
                        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-900">
                          {r.totalGuests}{" "}
                          {r.totalGuests === 1 ? "Guest" : "Guests"}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="rounded-2xl bg-white p-6 shadow-xl">
                <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
                  <h3 className="inline-flex items-center gap-2 text-lg font-extrabold text-[#871124]">
                    <UserX className="h-5 w-5" />
                    Not Coming ({notComingList.length})
                  </h3>
                </div>
                {notComingList.length === 0 ? (
                  <p className="py-6 text-center text-sm text-slate-500">
                    Nobody has declined yet.
                  </p>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {notComingList.map((r) => (
                      <li
                        key={r.id}
                        className="flex flex-wrap items-center justify-between gap-2 py-3"
                      >
                        <div>
                          <p className="font-bold text-slate-900">{r.name}</p>
                          {r.message && (
                            <p className="text-xs text-slate-600 italic">
                              &ldquo;{r.message}&rdquo;
                            </p>
                          )}
                        </div>
                        <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-800">
                          Can&apos;t Make It
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </div>
        )}

        {/* === TAB 2: SEPARATE RSVPED GUESTS TAB === */}
        {activeTab === "rsvps" && (
          <section className="rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="relative min-w-[240px] flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search guest name, contact, or note..."
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pr-4 pl-10 text-sm font-medium text-slate-900 outline-none focus:border-[#871124] focus:bg-white"
                />
              </div>

              <div className="flex items-center gap-1.5">
                {[
                  { id: "all" as const, label: `All (${records.length})` },
                  {
                    id: "yes" as const,
                    label: `Coming (${comingList.length})`,
                  },
                  {
                    id: "no" as const,
                    label: `Not Coming (${notComingList.length})`,
                  },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setStatusFilter(f.id)}
                    className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                      statusFilter === f.id
                        ? "bg-[#871124] text-white"
                        : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredRecords.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 py-12 text-center">
                <p className="text-lg font-bold text-slate-800">
                  {records.length === 0
                    ? "No RSVPs received yet"
                    : "No matching guests found"}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b-2 border-slate-200 bg-slate-50 text-xs font-extrabold tracking-wider text-slate-700 uppercase">
                      <th className="px-3 py-3">Guest</th>
                      <th className="px-3 py-3">Status</th>
                      <th className="px-3 py-3">Adults (Veg / Non-Veg)</th>
                      <th className="px-3 py-3">Kids (Veg / Non-Veg)</th>
                      <th className="px-3 py-3">Total</th>
                      <th className="px-3 py-3">Allergies &amp; Note</th>
                      <th className="px-3 py-3 text-right">Delete</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {filteredRecords.map((r) => (
                      <tr key={r.id} className="align-top hover:bg-slate-50/70">
                        <td className="px-3 py-3.5">
                          <div className="font-bold text-slate-900">
                            {r.name}
                          </div>
                          {r.contact && (
                            <div className="text-xs text-slate-600">
                              {r.contact}
                            </div>
                          )}
                          <div className="text-[11px] text-slate-400">
                            {formatTimestamp(r.updatedAt)}
                          </div>
                        </td>
                        <td className="px-3 py-3.5">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${
                              r.status === "yes"
                                ? "bg-emerald-100 text-emerald-900"
                                : "bg-rose-100 text-rose-800"
                            }`}
                          >
                            {r.status === "yes" ? "Coming" : "Not Coming"}
                          </span>
                        </td>
                        <td className="px-3 py-3.5 text-xs font-semibold">
                          {r.status === "yes" ? (
                            <>
                              <span className="text-[#134a31]">
                                {r.adultsVeg} Veg
                              </span>{" "}
                              /{" "}
                              <span className="text-[#871124]">
                                {r.adultsNonVeg} Non-Veg
                              </span>
                            </>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="px-3 py-3.5 text-xs font-semibold">
                          {r.status === "yes" ? (
                            <>
                              <span className="text-[#134a31]">
                                {r.kidsVeg} Veg
                              </span>{" "}
                              /{" "}
                              <span className="text-[#871124]">
                                {r.kidsNonVeg} Non-Veg
                              </span>
                            </>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="px-3 py-3.5 text-base font-extrabold text-slate-900">
                          {r.totalGuests}
                        </td>
                        <td className="max-w-[240px] px-3 py-3.5 text-xs text-slate-700">
                          {r.allergies && (
                            <div className="mb-1 inline-block rounded bg-amber-100 px-2 py-0.5 font-bold text-amber-900">
                              Allergies: {r.allergies}
                            </div>
                          )}
                          <div>{r.message || (!r.allergies ? "—" : "")}</div>
                        </td>
                        <td className="px-3 py-3.5 text-right">
                          <button
                            type="button"
                            disabled={deletingId === r.id}
                            onClick={() => handleDelete(r.id, r.name)}
                            aria-label={`Delete RSVP for ${r.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-rose-100 hover:text-rose-700"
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
                  <tfoot>
                    <tr className="border-t-2 border-slate-300 bg-amber-50/80 text-xs font-extrabold text-slate-900">
                      <td className="px-3 py-3" colSpan={2}>
                        FILTERED TOTALS ({filteredRecords.length}{" "}
                        {filteredRecords.length === 1 ? "Party" : "Parties"})
                      </td>
                      <td className="px-3 py-3">
                        <span className="text-[#134a31]">
                          {filteredTotals.adultsVeg} Veg
                        </span>{" "}
                        /{" "}
                        <span className="text-[#b8111b]">
                          {filteredTotals.adultsNonVeg} Non-Veg
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <span className="text-[#134a31]">
                          {filteredTotals.kidsVeg} Veg
                        </span>{" "}
                        /{" "}
                        <span className="text-[#b8111b]">
                          {filteredTotals.kidsNonVeg} Non-Veg
                        </span>
                      </td>
                      <td className="px-3 py-3 text-base font-extrabold text-slate-900">
                        {filteredTotals.totalGuests}
                      </td>
                      <td className="px-3 py-3" colSpan={2}>
                        Veg: {filteredTotals.adultsVeg + filteredTotals.kidsVeg}{" "}
                        • Non-Veg:{" "}
                        {filteredTotals.adultsNonVeg +
                          filteredTotals.kidsNonVeg}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </section>
        )}

        {/* === TAB 3: WHO OPENED THE WEB LINK, WHERE THEY OPENED, & NOT RSVPED YET LOG === */}
        {activeTab === "opens" && (
          <section className="rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  Link Open Activity &amp; Pending Guests Log
                </h2>
                <p className="mt-0.5 text-xs text-slate-600">
                  Tracks everyone who opened the invitation link, where they
                  opened it (app, device &amp; location), and flags guests who
                  opened without RSVPing yet.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setOpenFilter("all")}
                  className={`rounded-xl px-3.5 py-2 text-xs font-bold ${
                    openFilter === "all"
                      ? "bg-[#871124] text-white"
                      : "border border-slate-300 bg-white text-slate-700"
                  }`}
                >
                  All Opens ({visits.length})
                </button>
                <button
                  type="button"
                  onClick={() => setOpenFilter("pending")}
                  className={`rounded-xl px-3.5 py-2 text-xs font-bold ${
                    openFilter === "pending"
                      ? "bg-amber-600 text-white"
                      : "border border-slate-300 bg-white text-slate-700"
                  }`}
                >
                  Opened — Not RSVPed Yet ({stats?.openedNotRsvpedCount ?? 0})
                </button>
                <button
                  type="button"
                  onClick={() => downloadVisitsCsv(visits, records)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#134a31] px-3.5 py-2 text-xs font-bold text-white"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export Log CSV
                </button>
              </div>
            </div>

            {stats?.backend === "Browser Local Storage" && (
              <div className="mb-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900">
                <strong>Tip for tracking opens across all guests&apos; phones:</strong>{" "}
                Connect our 2-minute Google Sheets script (
                <code>docs/google-sheets-script.gs</code>) via{" "}
                <code>NEXT_PUBLIC_GOOGLE_SHEETS_WEBHOOK_URL</code> in GitHub
                Actions Variables so every guest&apos;s phone logs straight into
                this dashboard &amp; your Google Sheet!
              </div>
            )}

            {enrichedVisits.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 py-12 text-center">
                <p className="text-base font-bold text-slate-800">
                  {visits.length === 0
                    ? "No link opens logged yet"
                    : "Everyone who opened has already RSVPed!"}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b-2 border-slate-200 bg-slate-50 text-xs font-extrabold tracking-wider text-slate-700 uppercase">
                      <th className="px-3 py-3">Who Opened</th>
                      <th className="px-3 py-3">RSVP Status</th>
                      <th className="px-3 py-3">Where Opened (App &amp; Device)</th>
                      <th className="px-3 py-3">Location / Timezone</th>
                      <th className="px-3 py-3">Opened At</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {enrichedVisits.map(({ visit, matchedRsvp }) => (
                      <tr key={visit.id} className="hover:bg-slate-50/70">
                        <td className="px-3 py-3.5 font-bold text-slate-900">
                          {visit.guestLabel}
                        </td>
                        <td className="px-3 py-3.5">
                          {matchedRsvp ? (
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                                matchedRsvp.status === "yes"
                                  ? "bg-emerald-100 text-emerald-900"
                                  : "bg-rose-100 text-rose-800"
                              }`}
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              {matchedRsvp.status === "yes"
                                ? `RSVPed: Coming (${matchedRsvp.totalGuests})`
                                : "RSVPed: Not Coming"}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-900">
                              <Clock className="h-3.5 w-3.5" />
                              Opened — Not RSVPed Yet
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-3.5 text-xs font-semibold text-slate-700">
                          <span className="inline-flex items-center gap-1.5">
                            <Smartphone className="h-3.5 w-3.5 text-slate-400" />
                            {visit.source} • {visit.device}
                          </span>
                        </td>
                        <td className="px-3 py-3.5 text-xs font-medium text-slate-700">
                          <span className="inline-flex items-center gap-1.5">
                            <Globe className="h-3.5 w-3.5 text-slate-400" />
                            {visit.location}
                          </span>
                        </td>
                        <td className="px-3 py-3.5 text-xs text-slate-600">
                          {formatTimestamp(visit.openedAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* === TAB 4: WHATSAPP PERSONALIZED LINKS & QR === */}
        {activeTab === "share" && (
          <section className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl bg-white p-6 shadow-xl">
              <div className="mb-2 flex items-center gap-2 text-xs font-bold tracking-wider text-[#134a31] uppercase">
                <QrCode className="h-4 w-4" />
                Personalized WhatsApp Invite &amp; QR
              </div>
              <h2 className="text-xl font-extrabold text-slate-900">
                Create Custom Guest Link
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Sending a personalized link greets the guest by name on the
                wooden Christmas doors and automatically logs their exact name
                in your <strong>Link Opens</strong> tab!
              </p>
              <div className="mt-4 space-y-4">
                <input
                  type="text"
                  value={singleGuest}
                  onChange={(e) => setSingleGuest(e.target.value)}
                  placeholder="Guest or Family Name (leave blank for universal link)"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-base font-medium text-slate-900 outline-none focus:border-[#871124] focus:bg-white sm:text-sm"
                />
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <p className="break-all font-mono text-xs font-semibold text-[#871124]">
                    {singleInviteUrl}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => copyText("single-url", singleInviteUrl)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#871124] px-3.5 py-2 text-xs font-bold text-white"
                    >
                      {copiedKey === "single-url" ? (
                        <Check className="h-3.5 w-3.5" />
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
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#134a31] px-3.5 py-2 text-xs font-bold text-white"
                    >
                      {copiedKey === "single-msg"
                        ? "Copied!"
                        : "Copy WhatsApp Text"}
                    </button>
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(
                        buildShareMessage(singleGuest)
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#25d366] px-3.5 py-2 text-xs font-bold text-slate-950"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Send on WhatsApp
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
                {cardPreviewUrl && (
                  <div className="space-y-2.5 rounded-xl border border-amber-200 bg-amber-50/50 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wide text-[#c4121d] uppercase">
                        <ImageIcon className="h-3.5 w-3.5" />
                        Personalized Invite Thumbnail Card
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500">
                        1200×630 PNG
                      </span>
                    </div>
                    <img
                      src={cardPreviewUrl}
                      alt={`Personalized Christmas invitation thumbnail for ${singleGuest || "Guest"}`}
                      className="w-full rounded-xl border border-slate-200 shadow-md"
                    />
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={handleShareCardAndLink}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#c4121d] px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#df1b27]"
                      >
                        <Share2 className="h-3.5 w-3.5" />
                        {copiedKey === "single-card"
                          ? "Downloaded + Text Copied!"
                          : "Share Thumbnail + Link"}
                      </button>
                      <a
                        href={cardPreviewUrl}
                        download={`minu-manu-invite-${
                          formatNameToSlug(singleGuest) || "invite"
                        }.png`}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download Thumbnail (.png)
                      </a>
                    </div>
                  </div>
                )}

                {qrDataUrl && (
                  <div className="flex flex-col items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row">
                    <img
                      src={qrDataUrl}
                      alt="Invitation QR Code"
                      className="h-28 w-28 rounded-lg border border-slate-200 bg-white p-1"
                    />
                    <a
                      href={qrDataUrl}
                      download={`minu-manu-xmas-${
                        formatNameToSlug(singleGuest) || "invite"
                      }.png`}
                      className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#c4121d] px-4 py-2 text-xs font-bold text-[#c4121d] hover:bg-[#c4121d] hover:text-white"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download QR (.png)
                    </a>
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-2xl bg-white p-6 shadow-xl">
              <div className="mb-2 flex items-center gap-2 text-xs font-bold tracking-wider text-[#134a31] uppercase">
                <Link2 className="h-4 w-4" />
                Batch WhatsApp Sharing
              </div>
              <h2 className="text-xl font-extrabold text-slate-900">
                Bulk Guest Link Generator
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Paste one guest or family name per line to create tracked links
                for everyone.
              </p>
              <textarea
                rows={4}
                value={bulkGuests}
                onChange={(e) => setBulkGuests(e.target.value)}
                className="mt-4 w-full rounded-xl border border-slate-300 bg-slate-50 p-3.5 text-base font-medium text-slate-900 outline-none focus:border-[#871124] focus:bg-white sm:text-sm"
              />
              <div className="mt-4 max-h-64 space-y-2 overflow-y-auto">
                {parsedBulkGuests.map((guest, idx) => {
                  const url = buildInviteUrl(guest);
                  const msg = buildShareMessage(guest);
                  const key = `bulk-${idx}`;
                  return (
                    <div
                      key={`${guest}-${idx}`}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5"
                    >
                      <span className="text-sm font-bold text-slate-900">
                        {guest}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => copyText(`${key}-url`, url)}
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-slate-800"
                        >
                          {copiedKey === `${key}-url` ? "Copied!" : "Link"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadBulkCard(guest)}
                          className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-bold text-[#9e0e16]"
                        >
                          <ImageIcon className="h-3 w-3" />
                          Card
                        </button>
                        <button
                          type="button"
                          onClick={() => copyText(`${key}-msg`, msg)}
                          className="rounded-lg bg-[#134a31] px-2.5 py-1 text-xs font-bold text-white"
                        >
                          {copiedKey === `${key}-msg`
                            ? "Copied!"
                            : "Copy Text"}
                        </button>
                        <a
                          href={`https://wa.me/?text=${encodeURIComponent(msg)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg bg-[#25d366] px-2.5 py-1 text-xs font-bold text-slate-950"
                        >
                          <MessageCircle className="h-3 w-3" />
                          WhatsApp
                        </a>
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
