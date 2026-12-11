import {
  rsvpInputSchema,
  type RsvpRecord,
  type RsvpStats,
  type VisitRecord,
} from "@/lib/types";

const RSVP_STORAGE_KEY = "xmas_rsvps_v2";
const VISIT_STORAGE_KEY = "xmas_visits_v1";
const VISIT_SESSION_LOGGED_KEY = "xmas_visit_logged_session_v1";
const ADMIN_SESSION_KEY = "xmas_host_unlocked_v1";

const SHEETS_WEBHOOK_URL =
  process.env.NEXT_PUBLIC_GOOGLE_SHEETS_WEBHOOK_URL || "";
const SHEETS_SECRET = process.env.NEXT_PUBLIC_GOOGLE_SHEETS_SECRET || "";
const HOST_KEY_STORAGE = "xmas_host_key_v1";

/** Host key typed at login; lives only in this tab's sessionStorage, never in the bundle. */
function getHostKey(): string {
  if (typeof window === "undefined") return "";
  return window.sessionStorage.getItem(HOST_KEY_STORAGE) || "";
}

function generateId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function readLocal<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function writeLocal<T>(key: string, items: T[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(items));
  } catch {
    // Ignore private browsing quota errors
  }
}

export function getActiveBackendName(): string {
  return SHEETS_WEBHOOK_URL ? "Google Sheets (Live)" : "Browser Local Storage";
}

export function isHostUnlocked(): boolean {
  if (typeof window === "undefined") return false;
  return window.sessionStorage.getItem(ADMIN_SESSION_KEY) === "1";
}

/**
 * Host login. With the Google Sheets backend the key is verified by the Apps
 * Script itself (it refuses to return any guest data without the right
 * HOST_KEY), so nothing secret is shipped in the public site code. Without a
 * backend, the only data is the one stored in this browser, so there is
 * nothing to protect and any non-empty key opens the local dashboard.
 */
export async function unlockHost(key: string): Promise<boolean> {
  const hostKey = key.trim();
  if (!hostKey || typeof window === "undefined") return false;

  if (SHEETS_WEBHOOK_URL) {
    try {
      const url = new URL(SHEETS_WEBHOOK_URL);
      url.searchParams.set("hostKey", hostKey);
      const res = await fetch(url.toString(), { cache: "no-store" });
      if (!res.ok) return false;
      const data = (await res.json()) as { records?: unknown };
      if (!Array.isArray(data.records)) return false;
    } catch {
      return false;
    }
    window.sessionStorage.setItem(HOST_KEY_STORAGE, hostKey);
  }

  window.sessionStorage.setItem(ADMIN_SESSION_KEY, "1");
  return true;
}

export function lockHost(): void {
  if (typeof window !== "undefined") {
    window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
    window.sessionStorage.removeItem(HOST_KEY_STORAGE);
  }
}

function detectDevice(): string {
  if (typeof navigator === "undefined") return "Unknown";
  const ua = navigator.userAgent;
  if (/iPhone/i.test(ua)) return "iPhone";
  if (/iPad/i.test(ua)) return "iPad";
  if (/Android/i.test(ua)) return "Android";
  if (/Mac/i.test(ua)) return "Mac Desktop";
  if (/Windows/i.test(ua)) return "Windows PC";
  return "Browser";
}

function detectSource(): string {
  if (typeof navigator === "undefined" || typeof document === "undefined") {
    return "Direct Link";
  }
  const ua = navigator.userAgent;
  const ref = document.referrer.toLowerCase();
  if (/WhatsApp/i.test(ua) || ref.includes("whatsapp")) return "WhatsApp";
  if (/Instagram/i.test(ua) || ref.includes("instagram")) return "Instagram";
  if (/FBAN|FBAV|FB_IAB/i.test(ua) || ref.includes("facebook")) return "Facebook";
  if (ref.includes("mail.") || ref.includes("gmail")) return "Email";
  if (ref) {
    try {
      return new URL(ref).hostname.replace(/^www\./, "");
    } catch {
      return "Web Link";
    }
  }
  return /iPhone|Android/i.test(ua) ? "WhatsApp / SMS Direct" : "Direct Browser";
}

function resolveApproxLocation(timezone: string): string {
  // Privacy: no third-party IP lookup. The time zone is enough to tell
  // "local" guests from out-of-town ones.
  return timezone ? `Timezone: ${timezone}` : "Location unavailable";
}

/**
 * Automatically logs when a guest opens the web link (once per session),
 * capturing guest label (?to=), source app, device, and approximate location.
 */
export async function logInviteVisit(guestName?: string): Promise<void> {
  if (typeof window === "undefined") return;
  const label = guestName?.trim() || "Universal Link Visitor";
  const sessionKey = `${VISIT_SESSION_LOGGED_KEY}:${label.toLowerCase()}`;
  if (window.sessionStorage.getItem(sessionKey) === "1") return;
  window.sessionStorage.setItem(sessionKey, "1");

  const timezone =
    Intl.DateTimeFormat().resolvedOptions().timeZone || "Unknown";
  const location = resolveApproxLocation(timezone);

  const visit: VisitRecord = {
    id: generateId("visit"),
    guestLabel: label,
    openedAt: new Date().toISOString(),
    location,
    timezone,
    device: detectDevice(),
    source: detectSource(),
    urlQuery: window.location.search || "/",
  };

  const existing = readLocal<VisitRecord>(VISIT_STORAGE_KEY);
  existing.unshift(visit);
  writeLocal(VISIT_STORAGE_KEY, existing.slice(0, 300));

  if (SHEETS_WEBHOOK_URL) {
    try {
      await fetch(SHEETS_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          action: "log_visit",
          secret: SHEETS_SECRET,
          visit,
        }),
      });
    } catch {
      // Best-effort remote visit log
    }
  }
}

export async function listRsvpRecords(): Promise<RsvpRecord[]> {
  if (SHEETS_WEBHOOK_URL) {
    try {
      const url = new URL(SHEETS_WEBHOOK_URL);
      url.searchParams.set("hostKey", getHostKey());
      const res = await fetch(url.toString(), { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as {
          records?: RsvpRecord[];
          visits?: VisitRecord[];
        };
        if (Array.isArray(data.visits)) {
          writeLocal(VISIT_STORAGE_KEY, data.visits);
        }
        if (Array.isArray(data.records)) {
          writeLocal(RSVP_STORAGE_KEY, data.records);
          return data.records.sort(
            (a, b) =>
              new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
          );
        }
      }
    } catch {
      // Fall back to cached local records
    }
  }

  return readLocal<RsvpRecord>(RSVP_STORAGE_KEY).sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}

export async function listVisitRecords(): Promise<VisitRecord[]> {
  if (SHEETS_WEBHOOK_URL) {
    try {
      const url = new URL(SHEETS_WEBHOOK_URL);
      url.searchParams.set("include", "visits");
      url.searchParams.set("hostKey", getHostKey());
      const res = await fetch(url.toString(), { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { visits?: VisitRecord[] };
        if (Array.isArray(data.visits)) {
          writeLocal(VISIT_STORAGE_KEY, data.visits);
          return data.visits.sort(
            (a, b) =>
              new Date(b.openedAt).getTime() - new Date(a.openedAt).getTime()
          );
        }
      }
    } catch {
      // Fallback to local
    }
  }

  return readLocal<VisitRecord>(VISIT_STORAGE_KEY).sort(
    (a, b) => new Date(b.openedAt).getTime() - new Date(a.openedAt).getTime()
  );
}

export function clearLocalVisits(): void {
  writeLocal<VisitRecord>(VISIT_STORAGE_KEY, []);
}

export function findMatchingRsvpForVisit(
  visit: VisitRecord,
  records: RsvpRecord[]
): RsvpRecord | undefined {
  const label = visit.guestLabel.trim().toLowerCase();
  if (!label || label === "universal link visitor") return undefined;
  return records.find(
    (r) =>
      r.name.trim().toLowerCase() === label ||
      r.invitedAs.trim().toLowerCase() === label
  );
}

export async function submitRsvp(rawPayload: unknown): Promise<{
  ok: boolean;
  error?: string;
  updated?: boolean;
  record?: RsvpRecord;
}> {
  const parsed = rsvpInputSchema.safeParse(rawPayload);
  if (!parsed.success) {
    return {
      ok: false,
      error:
        parsed.error.issues[0]?.message || "Please check your RSVP details.",
    };
  }

  const input = parsed.data;
  const now = new Date().toISOString();
  const matchKey = (input.contact || input.name).trim().toLowerCase();

  const records = readLocal<RsvpRecord>(RSVP_STORAGE_KEY);
  const existingIdx = records.findIndex(
    (item) => (item.contact || item.name).trim().toLowerCase() === matchKey
  );

  let updated = false;
  let finalRecord: RsvpRecord;

  if (existingIdx >= 0) {
    const existing = records[existingIdx];
    finalRecord = {
      ...existing,
      ...input,
      id: existing.id,
      createdAt: existing.createdAt,
      updatedAt: now,
    };
    records[existingIdx] = finalRecord;
    updated = true;
  } else {
    finalRecord = {
      ...input,
      id: generateId("rsvp"),
      createdAt: now,
      updatedAt: now,
    };
    records.push(finalRecord);
  }
  writeLocal(RSVP_STORAGE_KEY, records);

  if (SHEETS_WEBHOOK_URL) {
    try {
      const res = await fetch(SHEETS_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          action: "upsert",
          secret: SHEETS_SECRET,
          record: finalRecord,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          record?: RsvpRecord;
          updated?: boolean;
        };
        if (data.record) finalRecord = data.record;
        if (typeof data.updated === "boolean") updated = data.updated;
      }
    } catch {
      // Keep local record
    }
  }

  return { ok: true, updated, record: finalRecord };
}

export async function removeRsvpRecord(id: string): Promise<boolean> {
  const records = readLocal<RsvpRecord>(RSVP_STORAGE_KEY);
  const next = records.filter((r) => r.id !== id);
  writeLocal(RSVP_STORAGE_KEY, next);

  if (SHEETS_WEBHOOK_URL) {
    try {
      await fetch(SHEETS_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          action: "delete",
          secret: SHEETS_SECRET,
          hostKey: getHostKey(),
          id,
        }),
      });
    } catch {
      // Best-effort remote delete
    }
  }

  return next.length !== records.length;
}

export function computeRsvpStats(
  records: RsvpRecord[],
  visits: VisitRecord[] = []
): RsvpStats {
  let yesResponses = 0;
  let noResponses = 0;
  let adultsVeg = 0;
  let adultsNonVeg = 0;
  let kidsVeg = 0;
  let kidsNonVeg = 0;

  for (const r of records) {
    if (r.status === "yes") {
      yesResponses += 1;
      adultsVeg += r.adultsVeg || 0;
      adultsNonVeg += r.adultsNonVeg || 0;
      kidsVeg += r.kidsVeg || 0;
      kidsNonVeg += r.kidsNonVeg || 0;
    } else {
      noResponses += 1;
    }
  }

  const totalAdults = adultsVeg + adultsNonVeg;
  const totalKids = kidsVeg + kidsNonVeg;
  const totalVeg = adultsVeg + kidsVeg;
  const totalNonVeg = adultsNonVeg + kidsNonVeg;

  const openedNotRsvpedCount = visits.filter(
    (v) => !findMatchingRsvpForVisit(v, records)
  ).length;

  return {
    totalResponses: records.length,
    yesResponses,
    noResponses,
    totalHeadcount: totalAdults + totalKids,
    totalAdults,
    totalKids,
    adultsVeg,
    adultsNonVeg,
    kidsVeg,
    kidsNonVeg,
    totalVeg,
    totalNonVeg,
    totalOpens: visits.length,
    openedNotRsvpedCount,
    backend: getActiveBackendName(),
  };
}

function csvEscape(value: string | number | boolean): string {
  const str = String(value ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function triggerCsvDownload(filename: string, csv: string): void {
  if (typeof window === "undefined") return;
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadRsvpsCsv(records: RsvpRecord[]): void {
  const headers = [
    "Name",
    "Phone / Email",
    "Coming?",
    "Adults Veg",
    "Adults Non-Veg",
    "Kids Veg",
    "Kids Non-Veg",
    "Total Guests",
    "Food Allergies",
    "Message",
    "Invited As",
    "Updated At",
  ];
  const rows = records.map((r) =>
    [
      r.name,
      r.contact,
      r.status === "yes" ? "Yes" : "No",
      r.adultsVeg,
      r.adultsNonVeg,
      r.kidsVeg,
      r.kidsNonVeg,
      r.totalGuests,
      r.allergies || "",
      r.message,
      r.invitedAs,
      r.updatedAt,
    ]
      .map(csvEscape)
      .join(",")
  );
  triggerCsvDownload("manu-minu-rsvps.csv", [headers.join(","), ...rows].join("\r\n"));
}

export function downloadVisitsCsv(
  visits: VisitRecord[],
  records: RsvpRecord[]
): void {
  const headers = [
    "Guest / Link Label",
    "Status",
    "Where Opened (App/Source)",
    "Device",
    "Location",
    "Timezone",
    "Opened At",
  ];
  const rows = visits.map((v) => {
    const match = findMatchingRsvpForVisit(v, records);
    const statusLabel = match
      ? match.status === "yes"
        ? "RSVPed (Coming)"
        : "RSVPed (Not Coming)"
      : "Opened - Not RSVPed Yet";
    return [
      v.guestLabel,
      statusLabel,
      v.source,
      v.device,
      v.location,
      v.timezone,
      v.openedAt,
    ]
      .map(csvEscape)
      .join(",");
  });
  triggerCsvDownload(
    "manu-minu-link-opens.csv",
    [headers.join(","), ...rows].join("\r\n")
  );
}
