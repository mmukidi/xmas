# Christmas Invitation & RSVP — Manu & Minu

A mobile-first 3D Christmas invitation built with **Next.js (static export)**, **Tailwind CSS 4** and plain CSS 3D transforms.

## How it feels

- **Apple-style "stay in one place" scrolling.** One pinned screen; as you scroll, photo backgrounds cross-fade and a translucent 3D glass card flies in and out (5 short scenes, then the RSVP). Total length is about 5 screens.
- **Native scrolling only.** No scroll hijacking and no smooth-scroll library: one passive scroll listener (`src/lib/useStoryScroll.ts`) writes CSS variables, CSS does the rest.
- **Fireworks** drift behind the glass (`src/components/Fireworks.tsx`) and a bigger show fires when someone RSVPs yes. Paused off-screen and for reduced-motion.
- **Mobile-first type:** Inter + Great Vibes script, nothing under 16px, high-contrast white/gold on dark photos.
- Reduced-motion and no-JS visitors get the same content as a simple stacked page.
- Light page: ~1 MB of WebP images; music downloads only after the first scroll.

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
