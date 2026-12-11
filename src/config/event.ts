export interface ScheduleItem {
  time: string;
  title: string;
  description: string;
  badge: string;
}

export interface EventConfig {
  title: string;
  subtitle: string;
  hosts: string;
  greetingHeading: string;
  greetingParagraphs: string[];
  closingLine: string;
  dateIso: string;
  endDateIso: string;
  dateDisplay: string;
  timeDisplay: string;
  rsvpDeadline: string;
  venue: {
    name: string;
    addressLine1: string;
    addressLine2: string;
    fullAddress: string;
    googleMapsUrl: string;
    appleMapsUrl: string;
  };
  schedule: ScheduleItem[];
  calendarDescription: string;
  whatsappTemplate: string;
}

export const EVENT_CONFIG: EventConfig = {
  title: "Christmas Celebration",
  subtitle: "Games, Feast, Music & Holiday Cheer in Apex",
  hosts: "Manu & Minu",
  greetingHeading: "Warmest Christmas Wishes",
  greetingParagraphs: [
    "Christmas in North Carolina may not come with snow outside, but our home is glowing with twinkling lights, festive music, and the warmth of the people we love most!",
    "Come celebrate Christmas Day with us—starting with super fun kids' games and lively family games, followed by a delicious Veg & Non-Veg holiday feast, laughter, and great memories all evening long.",
  ],
  closingLine: "With warm Christmas wishes & love,",
  dateIso: "2026-12-25T15:00:00-05:00",
  endDateIso: "2026-12-25T23:00:00-05:00",
  dateDisplay: "Friday, December 25, 2026",
  timeDisplay: "3:00 PM – 11:00 PM EST",
  rsvpDeadline: "December 20, 2026",
  venue: {
    name: "Manu & Minu's Home",
    addressLine1: "104 Corapeake Way",
    addressLine2: "Apex, NC 27539",
    fullAddress: "104 Corapeake Way, Apex, NC 27539",
    googleMapsUrl:
      "https://www.google.com/maps/search/?api=1&query=104+Corapeake+Way,+Apex,+NC+27539",
    appleMapsUrl:
      "https://maps.apple.com/?address=104+Corapeake+Way,+Apex,+NC+27539",
  },
  schedule: [
    {
      time: "3:00 PM",
      badge: "Kids Fun",
      title: "Kids Christmas Games & Activities",
      description:
        "Holiday treasure hunt, festive party games, giggles & prizes to kick off Christmas afternoon!",
    },
    {
      time: "4:30 PM",
      badge: "All Ages",
      title: "Family Games & Holiday Challenges",
      description:
        "Lively team challenges, Christmas trivia & laugh-out-loud family games for everyone.",
    },
    {
      time: "6:30 PM",
      badge: "Feast",
      title: "Christmas Dinner (Veg & Non-Veg)",
      description:
        "A generous festive spread with delicious vegetarian & non-vegetarian favorites and desserts.",
    },
    {
      time: "8:30 PM",
      badge: "Party",
      title: "Music, Celebration & Hangout",
      description:
        "Festive tunes, dancing, warm conversations & Christmas cheer continuing until 11:00 PM!",
    },
  ],
  calendarDescription:
    "You're invited to Manu & Minu's Christmas Party! Friday, Dec 25 from 3:00 PM to 11:00 PM at 104 Corapeake Way, Apex, NC 27539. Kids games start at 3 PM, family games at 4:30 PM, followed by Veg & Non-Veg Christmas dinner & celebration!",
  whatsappTemplate:
    "🎄✨ Merry Christmas, {guest}! Manu & Minu warmly invite you and your family to our Christmas Party on {date} ({time}) at 104 Corapeake Way, Apex, NC 27539. Open your invitation & RSVP here: {link}",
};

export function getSiteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "http://localhost:3000";
}

export function formatGuestSlugToName(slug: string): string {
  const decoded = decodeURIComponent(slug).trim();
  if (!decoded) return "";
  if (!decoded.includes(" ") && decoded.includes("-")) {
    return decoded
      .split("-")
      .filter(Boolean)
      .map((word) => {
        const lower = word.toLowerCase();
        if (lower === "and") return "&";
        if (lower === "family") return "Family";
        return word.charAt(0).toUpperCase() + word.slice(1);
      })
      .join(" ");
  }
  return decoded;
}

export function formatNameToSlug(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}
