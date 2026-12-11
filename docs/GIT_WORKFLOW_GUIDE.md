# Git & Deployment Guide — Christmas Invitation (`mmukidi/xmas`)

This guide explains how to edit, test, commit, and push updates to **Christmas at Manu & Minu's** so your changes go live automatically on GitHub Pages.

## Project Details

| Item | Value |
| --- | --- |
| **Local Folder** | `/Users/manu/Desktop/projects/xmas` |
| **GitHub Repo** | https://github.com/mmukidi/xmas |
| **Git Remote (`origin`)** | `git@github.com:mmukidi/xmas.git` (SSH) |
| **Main Branch** | `main` |
| **Live Invitation URL** | https://mmukidi.github.io/xmas/ |
| **Personalized Guest Link Example** | `https://mmukidi.github.io/xmas/?guest=Sharma-Family` |
| **Host Admin Dashboard** | https://mmukidi.github.io/xmas/admin/ |
| **Deploy Workflow** | `.github/workflows/deploy.yml` (runs automatically on every push to `main`) |

---

## Quick Everyday Workflow (Update → Test → Push)

### 1. Open Terminal and go to the project folder
```bash
cd /Users/manu/Desktop/projects/xmas
```

### 2. Check your current status & pull latest changes
```bash
git status
git pull origin main
```

### 3. Preview your edits locally while working
Start the local Next.js dev server:
```bash
npm run dev
```
Open `http://localhost:3000` in your browser. Press `Ctrl + C` in Terminal when finished.

### 4. Verify the production build before pushing (Recommended)
Run the exact same static export build that GitHub Pages runs:
```bash
rm -rf .next out
NEXT_PUBLIC_BASE_PATH=/xmas NEXT_PUBLIC_SITE_URL=https://mmukidi.github.io/xmas npm run build
npx tsc --noEmit
```
If this finishes with zero errors, your changes are safe to publish.

### 5. Review, stage, commit, and push to GitHub
Check what files changed:
```bash
git status
git diff
```

Stage your changes (either specific files or all changes):
```bash
# Stage all modified, new, and deleted files:
git add -A

# Or stage specific files only:
git add src/config/event.ts public/images/barn-door.webp
```

Create a clear commit message:
```bash
git commit -m "update: describe your change here"
```

Push to `main` (this automatically triggers GitHub Pages deployment):
```bash
git push origin main
```

---

## Checking Live Deployment Status

Every push to `main` runs **Deploy Christmas Invitation to GitHub Pages** (`.github/workflows/deploy.yml`), which typically takes **60–90 seconds**.

Check status from Terminal using GitHub CLI (`gh`):
```bash
# List recent deployments
gh run list --limit 3

# Watch the newest deployment live until it finishes
gh run watch
```

Or view deployments in your browser:
- https://github.com/mmukidi/xmas/actions

Once the run shows **green checkmark (`success`)**, hard-refresh https://mmukidi.github.io/xmas/ (`Cmd + Shift + R` on Mac) to bypass browser cache and view the update.

---

## Common Files You Might Update

| What You Want to Change | File Path |
| --- | --- |
| Party message, Bible verse, timetable, dress code, address, WhatsApp template | `src/config/event.ts` |
| Initial rustic Christmas door photo | `public/images/barn-door.webp` |
| Manu & Minu hero background photo | `public/images/manu-minu.jpg` |
| WhatsApp link preview image (`1200×630` landscape) | `public/images/og-card.jpg` |
| Background Christmas music track | `public/audio/christmas-bg.mp3` |
| Door opening animation & VIP guest crest | `src/components/RealisticChristmasDoor.tsx` |
| Main scenes, layout, glass panels & footer | `src/components/PinnedTheaterStage.tsx` |
| Background music volume (`TARGET_VOLUME = 0.3`) & play behavior | `src/components/AmbientMusic.tsx` |
| Subtle side fireworks & YES celebration burst | `src/components/FestiveFireworksCanvas.tsx` |
| RSVP form & Veg/Non-Veg counters | `src/components/RsvpForm.tsx` |
| Host Admin dashboard & custom WhatsApp family links | `src/components/AdminDashboard.tsx` |
| Admin PIN & RSVP/visit storage logic | `src/lib/client-rsvp.ts` |

> **Important for images and audio:** Always place files inside `public/images/` or `public/audio/` and wrap paths in `assetPath("/images/...")` or `assetPath("/audio/...")` from `src/lib/assets.ts` so they work under the `/xmas/` GitHub Pages URL.

---

## Working Safely on a Feature Branch (Optional)

If you want to experiment with bigger changes without affecting the live invitation right away:

```bash
# 1. Create and switch to a new branch
git checkout -b feature/my-experiment

# 2. Make edits, test locally, and commit
git add -A
git commit -m "feat: try new design idea"

# 3. When happy, merge into main and push live
git checkout main
git merge feature/my-experiment
git push origin main

# 4. Clean up the old branch
git branch -d feature/my-experiment
```

---

## Undoing Changes & Rolling Back

### View recent commit history
```bash
git log --oneline -n 10
```

### Discard uncommitted edits to a single file
```bash
git checkout -- path/to/file.tsx
```

### Undo a commit that was already pushed to GitHub (Safe Rollback)
Use `git revert` instead of rewriting history — it creates a new commit that cleanly undoes the mistake and automatically redeploys the previous working version:
```bash
git revert <commit-hash>
git push origin main
```

---

## Troubleshooting

### `git push` asks for permission or fails over SSH
Verify your SSH key is connected to GitHub:
```bash
ssh -T git@github.com
```
You should see: `Hi mmukidi! You've successfully authenticated...`

### Check GitHub CLI sign-in
```bash
gh auth status
```

### Build complains about stale Next.js types after deleting/renaming files
Clear the build cache and rebuild:
```bash
rm -rf .next out
NEXT_PUBLIC_BASE_PATH=/xmas NEXT_PUBLIC_SITE_URL=https://mmukidi.github.io/xmas npm run build
```

### Live site still shows old version after deploy succeeded
GitHub Pages & mobile browsers cache assets briefly. Force a fresh reload:
- **Mac Safari/Chrome:** `Cmd + Shift + R`
- **iPhone/Android:** Open in a new private/incognito tab or append `?v=2` to the URL (e.g., `https://mmukidi.github.io/xmas/?v=2`).
