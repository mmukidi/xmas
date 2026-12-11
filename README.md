# Christmas Greeting Invitation & RSVP

A custom, mobile-first interactive Christmas greeting card and RSVP web app built with **Next.js (App Router)**, **Tailwind CSS**, and **Framer Motion**.

## Highlights

- **Scroll-Scrubbed Velvet Curtain & Conservatory Arch Reveal**: Instant zero-scroll WhatsApp cover showing Who/When/Where, followed by twin velvet emerald curtains & hanging golden ornaments that physically part open as you scroll (or tap the crimson wax seal) to bloom into the snow-covered Victorian Conservatory.
- **Bespoke 4K Editorial Photography & Sticky Stacking Deck**: Four cohesive Christmas photographs layered in a sticky stacking card deck (`When & Where`, interactive `Dress Code Color Swatches`, and a scroll-drawn golden `Order of the Evening` timeline) plus a 3D scroll-tilted cotton letterpress greeting card.
- **WhatsApp Mobile-First UX**: Built for mobile in-app browsers with a Liquid Glass floating bottom dock (`RSVP`, `Maps`, `Save`, `Music`), iOS anti-zoom form inputs, `100svh` layout, and dynamic photographic `1200×630` Open Graph preview cards.
- **15-Second Frictionless RSVP**: Attendance status, party size, guest names, dietary preferences, playlist song requests, golden confetti burst on confirmation, and a live Holiday Wishes Wall.
- **One-Click Calendar & Maps**: Generates a downloadable `.ics` file (`/api/calendar`), Google Calendar link, and Apple/Google Maps links.
- **Private Host Dashboard (`/admin`)**: PIN-protected dashboard with live headcount metrics, searchable guest table, CSV export, bulk personalized link generator, WhatsApp share buttons, and downloadable QR codes for printed cards.
- **Pluggable Storage**: Works immediately locally (JSON file in `data/rsvps.json`), and switches to **Supabase** or **Google Sheets** in production via environment variables.

## Quick Start

```bash
npm install
npm run dev
```

- Invitation: `http://localhost:3000`
- Personalized preview: `http://localhost:3000/?to=Sarah%20%26%20Alex`
- Host Dashboard: `http://localhost:3000/admin` (default PIN: `2026`)

## Customize Your Event

Edit **`src/config/event.ts`** to update the title, greeting letter, host names, date/time, venue & map links, dress code, schedule, and WhatsApp message template.

## Deploy to GitHub Pages (Included Workflow)

This repo includes `.github/workflows/deploy.yml` which automatically builds and deploys the static site to GitHub Pages on every push to `main`:

1. In your GitHub repository, open **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
2. Push to `main` — GitHub Actions builds the static export with the exact repository base path and publishes to `https://<username>.github.io/<repo>/`.
3. *(Optional for live shared RSVPs across all guests)* Deploy `docs/google-sheets-script.gs` as a Google Apps Script Web App (`Execute as: Me`, `Who has access: Anyone`) and add `NEXT_PUBLIC_GOOGLE_SHEETS_WEBHOOK_URL` (and optionally `NEXT_PUBLIC_HOST_PIN`) under **Settings → Secrets and variables → Actions → Variables**.
