import {
  rsvpInputSchema,
  type PublicWish,
  type RsvpRecord,
  type RsvpStats,
} from "@/lib/types";

const STORAGE_KEY = "xmas_rsvps_v1";
const ADMIN_SESSION_KEY = "xmas_host_unlocked_v1";

const SHEETS_WEBHOOK_URL =
  process.env.NEXT_PUBLIC_GOOGLE_SHEETS_WEBHOOK_URL || "";
const SHEETS_SECRET = process.env.NEXT_PUBLIC_GOOGLE_SHEETS_SECRET || "";
const HOST_PIN = process.env.NEXT_PUBLIC_HOST_PIN || "2026";

function generateId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `rsvp-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function readLocalRecords(): RsvpRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as RsvpRecord[]) : [];
  } catch {
    return [];
  }
}

function writeLocalRecords(records: RsvpRecord[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore private-mode storage quota errors
  }
}

export function getActiveBackendName(): string {
  return SHEETS_WEBHOOK_URL ? "Google Sheets (Live)" : "Browser Local Storage";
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

export async function listRsvpRecords(): Promise<RsvpRecord[]> {
  if (SHEETS_WEBHOOK_URL) {
    try {
      const url = new URL(SHEETS_WEBHOOK_URL);
      if (SHEETS_SECRET) url.searchParams.set("secret", SHEETS_SECRET);
      const res = await fetch(url.toString(), { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { records?: RsvpRecord[] };
        if (Array.isArray(data.records)) {
          writeLocalRecords(data.records);
          return data.records.sort(
            (a, b) =>
              new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
          );
        }
      }
    } catch {
      // Fall back to cached local records if offline
    }
  }

  return readLocalRecords().sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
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

  // Upsert locally immediately for instant feedback
  const records = readLocalRecords();
  const existingIdx = records.findIndex(
    (item) => item.email.toLowerCase() === input.email.toLowerCase()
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
      id: generateId(),
      createdAt: now,
      updatedAt: now,
    };
    records.push(finalRecord);
  }
  writeLocalRecords(records);

  // Sync to Google Sheets webhook if configured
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
        if (data.record) {
          finalRecord = data.record;
        }
        if (typeof data.updated === "boolean") {
          updated = data.updated;
        }
      }
    } catch {
      // Keep local record if webhook is temporarily unreachable
    }
  }

  return { ok: true, updated, record: finalRecord };
}

export async function removeRsvpRecord(id: string): Promise<boolean> {
  const records = readLocalRecords();
  const next = records.filter((r) => r.id !== id);
  writeLocalRecords(next);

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

  return next.length !== records.length;
}

export function extractPublicWishes(records: RsvpRecord[]): PublicWish[] {
  return records
    .filter((r) => r.showOnWall && r.message.trim().length > 0)
    .map((r) => ({
      id: r.id,
      name: r.name,
      message: r.message.trim(),
      status: r.status,
      createdAt: r.updatedAt || r.createdAt,
    }));
}

export function computeRsvpStats(records: RsvpRecord[]): RsvpStats {
  let attendingResponses = 0;
  let declinedResponses = 0;
  let totalHeadcount = 0;
  const dietaryCounts: Record<string, number> = {};

  for (const r of records) {
    if (r.status === "attending") {
      attendingResponses += 1;
      totalHeadcount += r.guestsCount;
      for (const item of r.dietary) {
        dietaryCounts[item] = (dietaryCounts[item] ?? 0) + 1;
      }
    } else {
      declinedResponses += 1;
    }
  }

  return {
    totalResponses: records.length,
    attendingResponses,
    declinedResponses,
    totalHeadcount,
    dietaryCounts,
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

export function downloadRsvpsCsv(records: RsvpRecord[]): void {
  if (typeof window === "undefined") return;
  const headers = [
    "Name",
    "Email",
    "Status",
    "Guests Count",
    "Guest Names",
    "Dietary",
    "Dietary Notes",
    "Song Request",
    "Holiday Message",
    "Show On Wall",
    "Invited As",
    "Updated At",
  ];

  const rows = records.map((r) =>
    [
      r.name,
      r.email,
      r.status,
      r.guestsCount,
      r.guestNames,
      r.dietary.join("; "),
      r.dietaryNotes,
      r.songRequest,
      r.message,
      r.showOnWall ? "Yes" : "No",
      r.invitedAs,
      r.updatedAt,
    ]
      .map(csvEscape)
      .join(",")
  );

  const csv = [headers.join(","), ...rows].join("\r\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "christmas-rsvps.csv";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
