export interface ScheduleItem {
  time: string;
  title: string;
  description: string;
  badge: string;
}

export interface PracticalDetail {
  label: string;
  value: string;
}

export interface EventConfig {
  title: string;
  subtitle: string;
  hosts: string;
  greetingHeading: string;
  uglySweaterHook: string;
  greetingParagraphs: string[];
  closingLine: string;
  dateIso: string;
  endDateIso: string;
  dateDisplay: string;
  shortDatePill: string;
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
  practicalDetails: PracticalDetail[];
  schedule: ScheduleItem[];
  calendarDescription: string;
  whatsappTemplate: string;
}

export const EVENT_CONFIG: EventConfig = {
  title: "Christmas at Manu & Minu's",
  subtitle: "Ugly Sweaters, Games, Feast & Warm Holiday Cheer",
  hosts: "Manu & Minu",
  greetingHeading: "Open Gifts at Home, Then Celebrate With Us at 3!",
  uglySweaterHook:
    "Ugly Christmas sweaters strongly encouraged — best sweater wins a prize (kids & adults)!",
  greetingParagraphs: [
    "Open gifts at home in the morning, then come celebrate Christmas Day with us starting at 3:00 PM! Our doors are wide open for an afternoon and evening filled with laughter, warmth, and the true joy of Christmas together.",
    "Break out your best ugly Christmas sweater for our prize contest, jump into kids' and family games, and enjoy a hearty Veg & Non-Veg holiday feast with great music until 11 PM.",
  ],
  closingLine: "Can't wait to celebrate with you,",
  dateIso: "2026-12-25T15:00:00-05:00",
  endDateIso: "2026-12-25T23:00:00-05:00",
  dateDisplay: "Friday, December 25, 2026",
  shortDatePill: "Fri Dec 25 · 3–11 PM · Apex",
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
  practicalDetails: [
    { label: "RSVP By", value: "Sunday, Dec 20, 2026" },
    {
      label: "Dress Code",
      value: "Ugly Christmas Sweaters & Festive Cozy (Prize for best sweater!)",
    },
    { label: "Setting", value: "Cozy Indoors (warm living & dining spaces)" },
    { label: "Parking", value: "Free driveway & street parking on Corapeake Way" },
    { label: "Kids Games", value: "All ages welcome (toddlers through teens)" },
    {
      label: "What to Bring",
      value: "Just yourselves & holiday cheer — food & drinks are on us!",
    },
    {
      label: "Gift Exchange",
      value: "Optional $20 wrapped White Elephant / Ornament Swap",
    },
  ],
  schedule: [
    {
      time: "3:00 PM",
      badge: "Kids • All Ages",
      title: "Kids Christmas Games & Sweater Parade",
      description:
        "Holiday treasure hunt, crafts, giggles, and our kids' ugly-sweater mini parade with prizes!",
    },
    {
      time: "4:30 PM",
      badge: "Family Fun",
      title: "Family Games & Best Sweater Contest",
      description:
        "Lively team games, Christmas trivia, and crowning the Best Ugly Sweater winners!",
    },
    {
      time: "6:30 PM",
      badge: "Feast",
      title: "Christmas Dinner (Veg & Non-Veg)",
      description:
        "A generous festive spread with delicious vegetarian & non-vegetarian mains and holiday desserts.",
    },
    {
      time: "8:30 PM",
      badge: "Celebrate",
      title: "Optional Gift Swap, Music & Hangout",
      description:
        "Optional $20 gift exchange, festive music, dancing, and warm fellowship until 11:00 PM!",
    },
  ],
  calendarDescription:
    "Christmas at Manu & Minu's! Open gifts at home, then join us Friday, Dec 25 from 3:00 PM to 11:00 PM at 104 Corapeake Way, Apex, NC 27539. Ugly sweaters encouraged (prizes!). Cozy indoors, free driveway/street parking, kids games (all ages), family games, Veg & Non-Veg dinner & optional $20 gift swap.",
  whatsappTemplate:
    "🎄✨ Merry Christmas, {guest}! Open gifts at home, then come celebrate Christmas at Manu & Minu's on {date} ({time}) at 104 Corapeake Way, Apex, NC 27539! Ugly sweaters encouraged (best sweater wins a prize!). Open your invitation & RSVP by Dec 20: {link}",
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
