import { EVENT_CONFIG } from "@/config/event";

function toIcsUtcDate(iso: string): string {
  const date = new Date(iso);
  return date
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

export function buildIcsContent(): string {
  const dtStart = toIcsUtcDate(EVENT_CONFIG.dateIso);
  const dtEnd = toIcsUtcDate(EVENT_CONFIG.endDateIso);
  const dtStamp = toIcsUtcDate(new Date().toISOString());
  const location = EVENT_CONFIG.venue.fullAddress;
  const uid = `manu-minu-xmas-2026-${dtStart}@christmas-rsvp`;

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Manu & Minu Christmas Party//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${escapeIcsText(`${EVENT_CONFIG.hosts}'s ${EVENT_CONFIG.title}`)}`,
    `DESCRIPTION:${escapeIcsText(EVENT_CONFIG.calendarDescription)}`,
    `LOCATION:${escapeIcsText(location)}`,
    "STATUS:CONFIRMED",
    "BEGIN:VALARM",
    "TRIGGER:-P1D",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeIcsText("Reminder: Manu & Minu's Christmas Party is tomorrow at 3:00 PM!")}`,
    "END:VALARM",
    "BEGIN:VALARM",
    "TRIGGER:-PT2H",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeIcsText("Starting in 2 hours: Manu & Minu's Christmas Party at 104 Corapeake Way, Apex, NC 27539!")}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return lines.join("\r\n");
}

export function downloadIcsFile(): void {
  if (typeof window === "undefined") return;
  const ics = buildIcsContent();
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "manu-minu-christmas-party.ics";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function buildGoogleCalendarUrl(): string {
  const start = toIcsUtcDate(EVENT_CONFIG.dateIso);
  const end = toIcsUtcDate(EVENT_CONFIG.endDateIso);

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `${EVENT_CONFIG.hosts}'s ${EVENT_CONFIG.title}`,
    dates: `${start}/${end}`,
    details: EVENT_CONFIG.calendarDescription,
    location: EVENT_CONFIG.venue.fullAddress,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
