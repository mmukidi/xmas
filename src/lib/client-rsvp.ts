import {
  rsvpInputSchema,
  type RsvpRecord,
  type RsvpStats,
  type VisitRecord,
} from "@/lib/types";

// Finalized v3/v2 storage keys — automatically clears older test RSVPs & visit logs
const RSVP_STORAGE_KEY = "xmas_rsvps_v3";
const VISIT_STORAGE_KEY = "xmas_visits_v2";
const VISIT_SESSION_LOGGED_KEY = "xmas_visit_logged_session_v2";
const ADMIN_SESSION_KEY = "xmas_host_unlocked_v1";
const LEGACY_KEYS_TO_PURGE = [
  "xmas_rsvps_v1",
  "xmas_rsvps_v2",
  "xmas_visits_v1",
  "xmas_visit_logged_session_v1",
];

let legacyPurged = false;
function purgeLegacyTestDataOnce(): void {
  if (legacyPurged || typeof window === "undefined") return;
  legacyPurged = true;
  try {
    for (const key of LEGACY_KEYS_TO_PURGE) {
      window.localStorage.removeItem(key);
      window.sessionStorage.removeItem(key);
    }
  } catch {
    // ignore storage errors
  }
}

export function clearAllLocalData(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(RSVP_STORAGE_KEY);
    window.localStorage.removeItem(VISIT_STORAGE_KEY);
    window.sessionStorage.removeItem(VISIT_SESSION_LOGGED_KEY);
    for (const key of LEGACY_KEYS_TO_PURGE) {
      window.localStorage.removeItem(key);
      window.sessionStorage.removeItem(key);
    }
  } catch {
    // ignore
  }
}

const FIREBASE_DB_URL = (
  process.env.NEXT_PUBLIC_FIREBASE_DB_URL ||
  "https://minu-manu-xmas-2026-default-rtdb.firebaseio.com"
)
  .trim()
  .replace(/\/+$/, "");
const SHEETS_WEBHOOK_URL =
  process.env.NEXT_PUBLIC_GOOGLE_SHEETS_WEBHOOK_URL || "";
const SHEETS_SECRET = process.env.NEXT_PUBLIC_GOOGLE_SHEETS_SECRET || "";
const HOST_PIN = process.env.NEXT_PUBLIC_HOST_PIN || "3646";
const NOTIFY_EMAIL = (
  process.env.NEXT_PUBLIC_NOTIFY_EMAIL || "7b6f5c452ceaefff3da7e38da6926df0"
).trim();
const WEB3FORMS_KEY = (process.env.NEXT_PUBLIC_WEB3FORMS_KEY || "").trim();

function sanitizeFirebaseKey(raw: string): string {
  return raw.replace(/[.#$\[\]/]/g, "_");
}

function normalizeRsvpRecord(raw: Partial<RsvpRecord>): RsvpRecord {
  const isYes = raw.status === "yes";
  const adultsVeg = isYes ? Number(raw.adultsVeg) || 0 : 0;
  const adultsNonVeg = isYes ? Number(raw.adultsNonVeg) || 0 : 0;
  const kidsVeg = isYes ? Number(raw.kidsVeg) || 0 : 0;
  const kidsNonVeg = isYes ? Number(raw.kidsNonVeg) || 0 : 0;
  const now = new Date().toISOString();
  return {
    id: String(raw.id || generateId("rsvp")),
    name: String(raw.name || "").trim(),
    contact: String(raw.contact || "").trim(),
    status: isYes ? "yes" : "no",
    adultsVeg,
    adultsNonVeg,
    kidsVeg,
    kidsNonVeg,
    totalGuests: adultsVeg + adultsNonVeg + kidsVeg + kidsNonVeg,
    allergies: isYes ? String(raw.allergies || "").trim() : "",
    message: String(raw.message || "").trim(),
    invitedAs: String(raw.invitedAs || "").trim(),
    createdAt: String(raw.createdAt || raw.updatedAt || now),
    updatedAt: String(raw.updatedAt || now),
  };
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs = 6000
): Promise<Response> {
  const controller = new AbortController();
  const timer =
    typeof window !== "undefined"
      ? window.setTimeout(() => controller.abort(), timeoutMs)
      : setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    if (typeof window !== "undefined") {
      window.clearTimeout(timer as number);
    } else {
      clearTimeout(timer);
    }
  }
}

async function fetchFirebaseRsvps(): Promise<RsvpRecord[] | null> {
  if (!FIREBASE_DB_URL) return null;
  try {
    const res = await fetchWithTimeout(
      `${FIREBASE_DB_URL}/rsvps.json`,
      { cache: "no-store" },
      5000
    );
    if (!res.ok) return null;
    const data = (await res.json()) as Record<string, Partial<RsvpRecord>> | null;
    if (!data || typeof data !== "object") return [];
    return Object.entries(data)
      .filter(([, val]) => val && typeof val === "object" && val.name)
      .map(([key, val]) => normalizeRsvpRecord({ ...val, id: val.id || key }))
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
  } catch {
    return null;
  }
}

async function putFirebaseRsvp(record: RsvpRecord): Promise<boolean> {
  if (!FIREBASE_DB_URL) return false;
  const key = sanitizeFirebaseKey(record.id);
  const url = `${FIREBASE_DB_URL}/rsvps/${encodeURIComponent(key)}.json`;
  const payload = JSON.stringify({ ...record, id: key });

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetchWithTimeout(
        url,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: payload,
        },
        7000
      );
      if (res.ok) return true;
    } catch {
      // Retry once on transient mobile network glitch
    }
  }
  return false;
}

async function deleteFirebaseRsvp(id: string): Promise<boolean> {
  if (!FIREBASE_DB_URL) return false;
  try {
    const key = sanitizeFirebaseKey(id);
    const res = await fetchWithTimeout(
      `${FIREBASE_DB_URL}/rsvps/${encodeURIComponent(key)}.json`,
      { method: "DELETE" },
      5000
    );
    return res.ok;
  } catch {
    return false;
  }
}

async function fetchFirebaseVisits(): Promise<VisitRecord[] | null> {
  if (!FIREBASE_DB_URL) return null;
  try {
    const res = await fetchWithTimeout(
      `${FIREBASE_DB_URL}/visits.json`,
      { cache: "no-store" },
      5000
    );
    if (!res.ok) return null;
    const data = (await res.json()) as Record<string, Partial<VisitRecord>> | null;
    if (!data || typeof data !== "object") return [];
    return Object.entries(data)
      .filter(([, val]) => val && typeof val === "object" && val.guestLabel)
      .map(([key, val]) => ({
        id: String(val.id || key),
        guestLabel: String(val.guestLabel || "Universal Link Visitor"),
        openedAt: String(val.openedAt || ""),
        location: String(val.location || ""),
        timezone: String(val.timezone || ""),
        device: String(val.device || ""),
        source: String(val.source || ""),
        urlQuery: String(val.urlQuery || "/"),
      }))
      .sort(
        (a, b) =>
          new Date(b.openedAt).getTime() - new Date(a.openedAt).getTime()
      );
  } catch {
    return null;
  }
}

async function putFirebaseVisit(visit: VisitRecord): Promise<void> {
  if (!FIREBASE_DB_URL) return;
  try {
    const key = sanitizeFirebaseKey(visit.id);
    await fetch(
      `${FIREBASE_DB_URL}/visits/${encodeURIComponent(key)}.json`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({ ...visit, id: key }),
      }
    );
  } catch {
    // Best-effort remote visit log
  }
}

async function deleteFirebaseVisit(id: string): Promise<void> {
  if (!FIREBASE_DB_URL) return;
  try {
    const key = sanitizeFirebaseKey(id);
    await fetchWithTimeout(
      `${FIREBASE_DB_URL}/visits/${encodeURIComponent(key)}.json`,
      { method: "DELETE" },
      5000
    );
  } catch {
    // Best-effort delete
  }
}

export async function clearAllData(
  currentRecords: RsvpRecord[],
  currentVisits: VisitRecord[]
): Promise<void> {
  clearAllLocalData();
  if (FIREBASE_DB_URL) {
    await Promise.all([
      ...currentRecords.map((r) => deleteFirebaseRsvp(r.id)),
      ...currentVisits.map((v) => deleteFirebaseVisit(v.id)),
    ]);
  }
}

function formatNotificationTime(isoString: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York",
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(isoString)) + " ET";
  } catch {
    return isoString;
  }
}

async function sendRsvpEmailNotification(
  record: RsvpRecord,
  updated: boolean
): Promise<void> {
  if (!NOTIFY_EMAIL || typeof fetch === "undefined") return;

  const isYes = record.status === "yes";
  const adults = (record.adultsVeg || 0) + (record.adultsNonVeg || 0);
  const kids = (record.kidsVeg || 0) + (record.kidsNonVeg || 0);
  const totalVeg = (record.adultsVeg || 0) + (record.kidsVeg || 0);
  const totalNonVeg = (record.adultsNonVeg || 0) + (record.kidsNonVeg || 0);
  const tag = updated ? " (Updated)" : "";

  const subject = isYes
    ? `🎄 Christmas RSVP YES${tag}: ${record.name} (${record.totalGuests} Guests — ${totalVeg} Veg / ${totalNonVeg} Non-Veg)`
    : `🎄 Christmas RSVP NO${tag}: ${record.name}`;

  const fields: Record<string, string> = {
    "Guest / Family": record.name,
    Response: isYes ? "Yes, Coming!" : "Can't Make It",
    "Submission Type": updated ? "Updated RSVP" : "New RSVP",
    "Contact (Phone / Email)": record.contact || "Not provided",
    "Total Guests": isYes
      ? `${record.totalGuests} (${adults} Adults, ${kids} Kids)`
      : "0",
    Vegetarian: isYes
      ? `${totalVeg} (${record.adultsVeg} Adults, ${record.kidsVeg} Kids)`
      : "0",
    "Non-Veg": isYes
      ? `${totalNonVeg} (${record.adultsNonVeg} Adults, ${record.kidsNonVeg} Kids)`
      : "0",
    "Food Allergies": record.allergies?.trim() || "None",
    "Message / Note": record.message?.trim() || "None",
    "Invited As": record.invitedAs?.trim() || "Universal Link",
    "Submitted At": formatNotificationTime(record.updatedAt),
  };

  // Primary instant email delivery via Web3Forms (sub-second, reliable)
  if (WEB3FORMS_KEY) {
    try {
      const web3Payload: Record<string, string> = {
        access_key: WEB3FORMS_KEY,
        subject,
        from_name: "Christmas at Minu & Manu's",
        ...fields,
      };
      if (record.contact && record.contact.includes("@")) {
        web3Payload.replyto = record.contact.trim();
      }
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        keepalive: true,
        body: JSON.stringify(web3Payload),
      });
      if (res.ok) return;
    } catch {
      // Fall through to FormSubmit fallback
    }
  }

  // Fallback via FormSubmit (unescaped email path + explicit _url)
  const payload: Record<string, string> = {
    _subject: subject,
    _template: "table",
    _captcha: "false",
    _url:
      typeof window !== "undefined"
        ? window.location.href
        : "https://mmukidi.github.io/xmas/",
    ...fields,
  };

  if (record.contact && record.contact.includes("@")) {
    payload._replyto = record.contact.trim();
  }

  try {
    await fetch(`https://formsubmit.co/ajax/${NOTIFY_EMAIL}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      keepalive: true,
      body: JSON.stringify(payload),
    });
  } catch {
    // Non-blocking notification — never interrupt guest RSVP confirmation
  }
}

function generateId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function readLocal<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  purgeLegacyTestDataOnce();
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
  if (FIREBASE_DB_URL) return "Google Firebase (Live)";
  if (SHEETS_WEBHOOK_URL) return "Google Sheets (Live)";
  return "Browser Local Storage";
}

export function isHostUnlocked(): boolean {
  if (typeof window === "undefined") return false;
  return window.sessionStorage.getItem(ADMIN_SESSION_KEY) === "1";
}

export function unlockHost(pin: string): boolean {
  if (pin.trim() !== HOST_PIN) return false;
  if (typeof window !== "undefined") {
    window.sessionStorage.setItem(ADMIN_SESSION_KEY, "1");
  }
  return true;
}

export function lockHost(): void {
  if (typeof window !== "undefined") {
    window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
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

async function resolveApproxLocation(timezone: string): Promise<string> {
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 2400);
    const res = await fetch("https://ipapi.co/json/", {
      signal: controller.signal,
    });
    window.clearTimeout(timer);
    if (res.ok) {
      const data = (await res.json()) as {
        city?: string;
        region_code?: string;
        country_code?: string;
      };
      const parts = [data.city, data.region_code, data.country_code].filter(
        Boolean
      );
      if (parts.length > 0) return parts.join(", ");
    }
  } catch {
    // Graceful fallback to timezone
  }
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
  const location = await resolveApproxLocation(timezone);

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

  if (FIREBASE_DB_URL) {
    void putFirebaseVisit(visit);
  }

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
  if (FIREBASE_DB_URL) {
    const cloudRecords = await fetchFirebaseRsvps();
    if (cloudRecords !== null) {
      writeLocal(RSVP_STORAGE_KEY, cloudRecords);
      return cloudRecords;
    }
  }

  if (SHEETS_WEBHOOK_URL) {
    try {
      const url = new URL(SHEETS_WEBHOOK_URL);
      if (SHEETS_SECRET) url.searchParams.set("secret", SHEETS_SECRET);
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
  if (FIREBASE_DB_URL) {
    const cloudVisits = await fetchFirebaseVisits();
    if (cloudVisits !== null) {
      writeLocal(VISIT_STORAGE_KEY, cloudVisits);
      return cloudVisits;
    }
  }

  if (SHEETS_WEBHOOK_URL) {
    try {
      const url = new URL(SHEETS_WEBHOOK_URL);
      url.searchParams.set("include", "visits");
      if (SHEETS_SECRET) url.searchParams.set("secret", SHEETS_SECRET);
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
  const normName = input.name.trim().toLowerCase();
  const normContact = input.contact.trim().toLowerCase();

  const localRecords = readLocal<RsvpRecord>(RSVP_STORAGE_KEY);
  // Also check cloud records for cross-device deduplication when updating an RSVP
  const cloudRecords = FIREBASE_DB_URL ? await fetchFirebaseRsvps() : null;
  const records = cloudRecords ?? localRecords;

  const existingIdx = records.findIndex((item) => {
    const itemContact = (item.contact || "").trim().toLowerCase();
    const itemName = (item.name || "").trim().toLowerCase();
    if (normContact && itemContact && itemContact === normContact) return true;
    return itemName === normName;
  });

  let updated = false;
  let finalRecord: RsvpRecord;

  if (existingIdx >= 0) {
    const existing = records[existingIdx];
    finalRecord = normalizeRsvpRecord({
      ...existing,
      ...input,
      id: sanitizeFirebaseKey(existing.id),
      createdAt: existing.createdAt,
      updatedAt: now,
    });
    records[existingIdx] = finalRecord;
    updated = true;
  } else {
    finalRecord = normalizeRsvpRecord({
      ...input,
      id: sanitizeFirebaseKey(generateId("rsvp")),
      createdAt: now,
      updatedAt: now,
    });
    records.push(finalRecord);
  }
  writeLocal(RSVP_STORAGE_KEY, records);

  // Primary cloud persistence: Google Firebase Realtime Database (with automatic retry)
  let firebaseSaved = false;
  if (FIREBASE_DB_URL) {
    firebaseSaved = await putFirebaseRsvp(finalRecord);
  }

  let sheetsSaved = false;
  if (SHEETS_WEBHOOK_URL) {
    try {
      const res = await fetch(SHEETS_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        redirect: "follow",
        body: JSON.stringify({
          action: "upsert",
          secret: SHEETS_SECRET,
          record: finalRecord,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          error?: string;
          record?: RsvpRecord;
          updated?: boolean;
        };
        if (!data.error) {
          sheetsSaved = true;
          if (data.record) {
            finalRecord = normalizeRsvpRecord(data.record);
            const idx = records.findIndex(
              (r) =>
                r.id === finalRecord.id ||
                r.name.trim().toLowerCase() === normName
            );
            if (idx >= 0) {
              records[idx] = finalRecord;
              writeLocal(RSVP_STORAGE_KEY, records);
            }
          }
          if (typeof data.updated === "boolean") updated = data.updated;
        }
      }
    } catch {
      // Keep local/Firebase record
    }
  }

  // If Firebase is configured and BOTH attempts failed (e.g. guest has no internet),
  // surface a clear retry prompt instead of silently dropping the RSVP.
  if (FIREBASE_DB_URL && !firebaseSaved && !sheetsSaved) {
    return {
      ok: false,
      error:
        "Could not save your RSVP to our server — please check your internet connection and tap submit again.",
    };
  }

  // Send direct email notification independently (never blocks or cancels saved RSVP)
  if (!sheetsSaved && NOTIFY_EMAIL) {
    void sendRsvpEmailNotification(finalRecord, updated);
  }

  return { ok: true, updated, record: finalRecord };
}

export async function removeRsvpRecord(id: string): Promise<boolean> {
  const records = readLocal<RsvpRecord>(RSVP_STORAGE_KEY);
  const next = records.filter((r) => r.id !== id);
  writeLocal(RSVP_STORAGE_KEY, next);

  let cloudDeleted = false;
  if (FIREBASE_DB_URL) {
    cloudDeleted = await deleteFirebaseRsvp(id);
  }

  if (SHEETS_WEBHOOK_URL) {
    try {
      await fetch(SHEETS_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          action: "delete",
          secret: SHEETS_SECRET,
          id,
        }),
      });
    } catch {
      // Best-effort remote delete
    }
  }

  return cloudDeleted || next.length !== records.length;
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
      adultsVeg += Number(r.adultsVeg) || 0;
      adultsNonVeg += Number(r.adultsNonVeg) || 0;
      kidsVeg += Number(r.kidsVeg) || 0;
      kidsNonVeg += Number(r.kidsNonVeg) || 0;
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
  triggerCsvDownload("minu-manu-rsvps.csv", [headers.join(","), ...rows].join("\r\n"));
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
    "minu-manu-link-opens.csv",
    [headers.join(","), ...rows].join("\r\n")
  );
}
