# Christmas Invitation & RSVP — Manu & Minu

A mobile-first 3D Christmas invitation built with **Next.js (static export)**, **Tailwind CSS 4** and plain CSS 3D transforms.

## How it feels

- **Native scrolling only.** No scroll hijacking and no smooth-scroll library. One passive scroll listener (`src/lib/useScrollEngine.ts`) writes a few CSS variables; everything else is CSS.
- **Barn doors swing open, camera flies through** the room into the invitation (a short ~1 screen sticky intro; tap *Open the doors* to skip straight through).
- **Zoom-through sections.** Every block flies in from depth and past the camera (`src/components/Zoom.tsx`). Content is fully visible without JavaScript and for `prefers-reduced-motion`.
- **Festive, high-contrast type:** *Mountains of Christmas* (headings), *Great Vibes* (script), *Plus Jakarta Sans* (body) on deep red/green with cream and gold.
- Layered snow at three depths, floating baubles, 3D extruded date, polaroid that tilts as you scroll.
- Light page: ~1 MB of images (WebP), music only downloads after the doors open.

## Run locally

```bash
npm install
npm run dev
```

Personalized link: `http://localhost:3000/?to=Sarah%20%26%20Alex`

## Edit the event

Everything (text, date, address, schedule, dress code) lives in **`src/config/event.ts`**.

## Deploy (GitHub Pages)

`.github/workflows/deploy.yml` builds and publishes on every push to `main`
(Settings → Pages → Source: **GitHub Actions**).

## Live RSVPs + private host dashboard

Without a backend, RSVPs only stay in each guest's own browser. To collect them for real:

1. Create a Google Sheet → **Extensions → Apps Script** → paste `docs/google-sheets-script.gs`.
2. Set **`HOST_KEY`** at the top of the script to a long random passphrase (this is what protects guest data; reads are refused while it is empty).
3. **Deploy → New deployment → Web app** (Execute as: Me, Who has access: Anyone). Re-deploy as a *new version* after any edit.
4. In GitHub: **Settings → Secrets and variables → Actions → Variables** → add `NEXT_PUBLIC_GOOGLE_SHEETS_WEBHOOK_URL` (the Web App URL).
5. Host dashboard is at `/admin/` (not linked from the invitation, `noindex`). Log in with your **host key**. The key is checked by the Apps Script, never stored in the site code.

`NEXT_PUBLIC_GOOGLE_SHEETS_SECRET` is optional and only filters spam: it ships to every guest's browser, so it is **not** a password.

## Privacy

No third-party IP lookup; invite opens log only the guest label, device type, source app and time zone.
