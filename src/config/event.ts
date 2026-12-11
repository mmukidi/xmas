export interface ScheduleItem {
  time: string;
  title: string;
  description: string;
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
    notes: string;
    googleMapsUrl: string;
    appleMapsUrl: string;
  };
  dressCode: {
    title: string;
    description: string;
  };
  schedule: ScheduleItem[];
  maxGuestsPerRsvp: number;
  dietaryOptions: string[];
  songOrBringLabel: string;
  songOrBringPlaceholder: string;
  calendarDescription: string;
  whatsappTemplate: string;
}

export const EVENT_CONFIG: EventConfig = {
  title: "A Winter's Eve Christmas Celebration",
  subtitle: "Candlelight, Holiday Cheer & Festive Dining",
  hosts: "Manu & Family",
  greetingHeading: "Warmest Wishes of the Season",
  greetingParagraphs: [
    "As the snow settles and the lights begin to glow, we would be truly delighted to gather with our favorite people to celebrate the magic of Christmas.",
    "Join us for an unhurried evening filled with spiced mulled wine, a candlelit holiday feast, festive music, and warm conversation by the fire.",
  ],
  closingLine: "With love & holiday cheer,",
  dateIso: "2026-12-24T18:30:00-05:00",
  endDateIso: "2026-12-24T23:00:00-05:00",
  dateDisplay: "Thursday, December 24, 2026",
  timeDisplay: "6:30 PM – 11:00 PM EST",
  rsvpDeadline: "December 18, 2026",
  venue: {
    name: "The Grand Crimson Hall",
    addressLine1: "124 Winterberry Lane",
    addressLine2: "Maple Heights, NY 10012",
    notes: "Complimentary parking & coat check at the main lantern entrance.",
    googleMapsUrl:
      "https://www.google.com/maps/search/?api=1&query=124+Winterberry+Lane+Maple+Heights+NY+10012",
    appleMapsUrl:
      "https://maps.apple.com/?q=124+Winterberry+Lane,+Maple+Heights,+NY+10012",
  },
  dressCode: {
    title: "Royal Crimson & Champagne Elegance",
    description:
      "Velvet crimson, rich burgundy, warm champagne gold, or your brightest holiday sparkle.",
  },
  schedule: [
    {
      time: "6:30 PM",
      title: "Arrival & Spiced Mulled Wine",
      description:
        "Warm welcomes, seasonal cocktails, cider, and festive hors d'oeuvres.",
    },
    {
      time: "7:30 PM",
      title: "Candlelit Christmas Feast",
      description:
        "A family-style holiday dinner with comforting classics & vegetarian mains.",
    },
    {
      time: "9:00 PM",
      title: "Dessert Bar & Gift Exchange",
      description:
        "Artisanal pies, hot cocoa bar, and an optional $25 wrapped ornament swap.",
    },
    {
      time: "10:00 PM",
      title: "Fireside Carols & Nightcaps",
      description:
        "Acoustic holiday favorites, espresso martinis, and midnight toasts.",
    },
  ],
  maxGuestsPerRsvp: 6,
  dietaryOptions: [
    "Vegetarian",
    "Vegan",
    "Gluten-Free",
    "Dairy-Free",
    "Nut Allergy",
  ],
  songOrBringLabel: "Holiday Playlist Request (Optional)",
  songOrBringPlaceholder: "e.g. Frank Sinatra – Have Yourself a Merry Little Christmas",
  calendarDescription:
    "You're invited to A Winter's Eve Christmas Celebration hosted by Manu & Family! Festive Cocktail attire. Complimentary parking available at the main entrance.",
  whatsappTemplate:
    "🎄 Merry Christmas, {guest}! You're warmly invited to {title} on {date} at {time}. Open your interactive holiday card & RSVP here: {link}",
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
  // If slug looks hyphenated without spaces (e.g. "sarah-and-alex"), prettify it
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
