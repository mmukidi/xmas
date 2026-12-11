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
  const location = `${EVENT_CONFIG.venue.name}, ${EVENT_CONFIG.venue.addressLine1}, ${EVENT_CONFIG.venue.addressLine2}`;
  const uid = `xmas-invite-${dtStart}@christmas-rsvp`;

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Christmas Greeting Invitation//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${escapeIcsText(EVENT_CONFIG.title)}`,
    `DESCRIPTION:${escapeIcsText(EVENT_CONFIG.calendarDescription)}`,
    `LOCATION:${escapeIcsText(location)}`,
    "STATUS:CONFIRMED",
    "BEGIN:VALARM",
    "TRIGGER:-P1D",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeIcsText(`Reminder: ${EVENT_CONFIG.title} is tomorrow!`)}`,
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
  link.download = "christmas-celebration.ics";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function buildGoogleCalendarUrl(): string {
  const start = toIcsUtcDate(EVENT_CONFIG.dateIso);
  const end = toIcsUtcDate(EVENT_CONFIG.endDateIso);
  const location = `${EVENT_CONFIG.venue.name}, ${EVENT_CONFIG.venue.addressLine1}, ${EVENT_CONFIG.venue.addressLine2}`;

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: EVENT_CONFIG.title,
    dates: `${start}/${end}`,
    details: EVENT_CONFIG.calendarDescription,
    location,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
