export interface ScheduleItem {
  time: string;
  short: string;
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
  partyHighlight: string;
  bibleVerse: {
    text: string;
    reference: string;
  };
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
  subtitle: "Family, Friends, Kids & Family Games, Feast, Drinks & Dance Music",
  hosts: "Manu & Minu",
  greetingHeading: "Gathering Together With Family & Friends",
  partyHighlight: "Kids & Family Games • Veg & Non-Veg Food • Wine & Drinks • Dance Music",
  bibleVerse: {
    text: "“Dear friends, let us love one another, for love comes from God.”",
    reference: "1 John 4:7",
  },
  greetingParagraphs: [
    "Christmas is all about gathering together with the family and friends who fill our lives with warmth, laughter, and love. Come join us at our home on Christmas Day for a joyful afternoon and evening of celebration together!",
    "We are planning an unforgettable Christmas party with fun kids' games, lively family games for everyone, a generous Veg & Non-Veg feast, festive wine & drinks, and great dance music all evening long.",
  ],
  closingLine: "With love, blessings & Christmas joy,",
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
    { label: "Dress Code", value: "Red or Green — festive sweaters, dresses & holiday colors" },
    { label: "Setting", value: "Cozy Indoors (warm living & dining spaces)" },
    { label: "Parking", value: "Free driveway & street parking on Corapeake Way" },
    { label: "Kids Games", value: "All ages welcome (toddlers through teens)" },
    {
      label: "Food & Drinks",
      value: "Veg & Non-Veg feast, wine, holiday drinks & desserts — all on us!",
    },
  ],
  schedule: [
    {
      time: "3:00 PM",
      short: "Kids games",
      badge: "Kids • All Ages",
      title: "Kids Games & Festive Fun",
      description:
        "Holiday treasure hunt, fun party activities, giggles, and exciting prizes to kick off Christmas afternoon!",
    },
    {
      time: "4:30 PM",
      short: "Family challenges",
      badge: "Family Fun",
      title: "Family Games & Holiday Challenges",
      description:
        "Lively team games, Christmas trivia, and laugh-out-loud family challenges for everyone.",
    },
    {
      time: "6:30 PM",
      short: "Feast & drinks",
      badge: "Food & Drinks",
      title: "Veg & Non-Veg Dinner, Wine & Drinks",
      description:
        "A generous holiday feast with delicious vegetarian & non-vegetarian favorites, wine, festive drinks & desserts.",
    },
    {
      time: "8:30 PM",
      short: "Dancing & music",
      badge: "Dance & Cheer",
      title: "Dance Music, Songs & Celebration",
      description:
        "Turn up the dance music, holiday beats, warm conversations, and Christmas cheer until 11:00 PM!",
    },
  ],
  calendarDescription:
    "Christmas at Manu & Minu's! Join family and friends on Friday, Dec 25 from 3:00 PM to 11:00 PM at 104 Corapeake Way, Apex, NC 27539. Kids games, family games, Veg & Non-Veg dinner, wine & holiday drinks, and dance music! Dress code: Red, Green, or festive sweaters.",
  whatsappTemplate:
    "🎄✨ Merry Christmas, {guest}! Manu & Minu warmly invite you and your family to celebrate Christmas Day with us on {date} ({time}) at 104 Corapeake Way, Apex, NC 27539! Join us for kids & family games, Veg & Non-Veg food, wine & drinks, and dance music. Open your personal invitation & RSVP by Dec 20: {link}",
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
