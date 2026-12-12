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
  subtitle: "Kids Games, Family Games, Food, Wine & Drinks, Music & Dance",
  hosts: "Manu & Minu",
  greetingHeading: "Gathering Together With Family & Friends",
  partyHighlight: "Kids Games • Family Games • Food, Wine & Drinks • Music & Dance",
  bibleVerse: {
    text: "“Dear friends, let us love one another, for love comes from God.”",
    reference: "1 John 4:7",
  },
  greetingParagraphs: [
    "Christmas is all about gathering together with the family and friends who fill our lives with warmth, laughter, and love. Come join us at our home on Christmas Day to celebrate together!",
    "We'll have fun kids games and family games, food available with wine and drinks, and plenty of music, dance, and party cheer all evening long.",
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
    { label: "Setting", value: "Cozy Indoors" },
    { label: "Parking", value: "Free driveway & street parking on Corapeake Way" },
    { label: "Kids Games", value: "All ages welcome" },
    {
      label: "Food & Drinks",
      value: "Veg & Non-Veg food available with wine and drinks",
    },
  ],
  schedule: [
    {
      time: "3:00 PM",
      badge: "Kids",
      title: "Kids Games",
      description:
        "Fun holiday games and playful activities for kids of all ages.",
    },
    {
      time: "4:30 PM",
      badge: "Family",
      title: "Family Games",
      description:
        "Lively team games, trivia, and fun challenges for the whole family.",
    },
    {
      time: "6:30 PM",
      badge: "Food & Drinks",
      title: "Food, Wine & Drinks",
      description:
        "Veg & Non-Veg food available along with wine and holiday drinks.",
    },
    {
      time: "8:30 PM",
      badge: "Party",
      title: "Music, Dance & Party",
      description:
        "Music, dancing, great conversations, and Christmas party cheer until 11:00 PM!",
    },
  ],
  calendarDescription:
    "Christmas at Manu & Minu's! Join family and friends on Friday, Dec 25 from 3:00 PM to 11:00 PM at 104 Corapeake Way, Apex, NC 27539. Kids games, family games, Veg & Non-Veg food available with wine and drinks, plus music and dance! Dress code: Red, Green, or festive sweaters.",
  whatsappTemplate:
    "🎄✨ Merry Christmas, {guest}! Manu & Minu warmly invite you and your family to celebrate Christmas Day with us on {date} ({time}) at 104 Corapeake Way, Apex, NC 27539! Kids games, family games, food available with wine & drinks, plus music and dance. Open your personal invitation & RSVP by Dec 20: {link}",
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
