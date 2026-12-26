# Project Handoff — Computer Skills (DigComp 3.0)

## Goal
Run the Next.js computer-literacy platform locally, add a persistent **Thai / English (`EN | ไทย`) language toggle** across the entire website and all 20 embedded HTML mini-games, redesign the UI into a **poppy, kid-friendly arty scrapbook style** with **book page-turn & typewriter transitions**, strip all personal info/secrets, and prepare clean exports for GitHub sharing.

---

## What Was Accomplished

### 1. Local Environment & Setup
- Installed **Node.js `v26.14.0` (LTS)** to `~/.local/node` (added to `~/.zshrc`) and ran `npm install`.
- Verified the Next.js 16 app runs cleanly via `npm run dev` (`http://localhost:3000`).

### 2. Full Bilingual Support (`EN | ไทย`)
- **App Shell & Pages**: Built a hydration-safe locale store (`lib/i18n.tsx`, `useSyncExternalStore` + `localStorage` key `cs_lang`, Thai default) with a segmented `EN | ไทย` toggle in `components/TopBar.tsx` and `components/GameOverlay.tsx`.
- **Content & Classroom Race (`/compete`)**:
  - Added English translations across `lib/content.ts`, `lib/teacher-guide.ts`, `lib/grade-levels.ts` (preserving canonical `ป.1`–`ม.3` API values), and `lib/compete-i18n.ts` (ID-keyed so multiplayer seeds stay identical across TH/EN players with zero DB changes).
  - Updated `lib/speak.ts` to play pre-recorded Thai MP3s first and fall back to browser `en-US` speech synthesis for English strings.
- **All 20 Embedded HTML Mini-Games (`public/games/`)**:
  - Generated **21 validated JSON dictionaries** (`public/games/_lib/i18n/_common.json` + all 20 lessons, **3,649 keys**).
  - Built `public/games/_lib/dlf-editorial.js` (auto-loaded by `dlf-unit-engine.js`, `dlf-ai-engine.js`, and `dlf-bossfight-engine.js`) to translate DOM text, attributes, and `dlf.speak()` live via `postMessage` without reloading the iframe or breaking `scripts/check-site.mjs` audio checks.

### 3. Poppy Kid-Friendly Scrapbook UI & Transitions
- **Visual System (`app/globals.css`, `app/layout.tsx`, `public/games/_lib/editorial-override.css`)**:
  - Craft notebook graph-paper background (`#F6F2E9`), crisp `2px solid #18181B` ink borders, hard offset shadows, striped washi-tape accents, hand-drawn SVG doodles, wavy ink header divider (`components/TopBar.tsx`), and Digital Classroom pop palette (Sky Blue `#4CC3FF`, Yellow `#FFD43B`, Mint `#52D67A`, Coral `#FF8C42`, Periwinkle `#A78BFA`).
  - Fonts: `Fredoka` + `Mitr` (display), `Caveat` + `Mali` (handwritten notes), `Plus Jakarta Sans` + `IBM Plex Sans Thai` (body), `JetBrains Mono` (codes/XP), `Sarabun` (certificate canvas).
- **Transitions**:
  - **Typewriter Headings** (`components/TypewriterHeading.tsx`): Grapheme-safe Thai + English typing animation with blinking cursor across all page headers.
  - **3D Book Page-Turn** (`bookTurnIn`): Applied to page transitions, AI module drill-downs, `/compete` view transitions, overlays, and screen switches inside all 20 games (respects `prefers-reduced-motion`).
- **Desktop / PC Monitor Polish**:
  - Tightened container width to `980px`, switched `.ledger` to a balanced 2-column desktop card grid, aligned footer links (`components/ClearComputer.tsx`), straightened large text cards for crisp 1080p rendering, and fixed 3D `perspective` stacking.

### 4. Privacy Cleanup & GitHub/Export Prep
- **PII & Secrets**: Confirmed zero `.env*` files or hardcoded API keys; removed all personal author name references from 9 files (`LICENSE`, `README.md`, `lib/i18n.tsx`, and 6 HTML games).
- **Git & Archives**:
  - Added `.env.example` and updated `.gitignore` (ignoring `*.zip`, `.env*`, `node_modules`, `.next`).
  - Re-initialized a clean single-commit `main` branch pointed at `https://github.com/bottleman621/comp-skills-main.git`.
  - Generated `computer-skills-shareable.zip` (`7.2 MB`, code + games + images) and `computer-skills-clean.zip` (`154 MB`, full media).

### 5. Game Results Synced to Neon (`certifications` table)
- When a student passes the final boss fight and types their name, their row now also stores the final-test `correct`/`total`, `lessons_done`, total `stars`, and per-lesson stars (`lessons`, JSON). Before, only name, grade and score % were saved.
- Files: `components/CertificateModal.tsx` (sends results), `app/api/certify/route.ts` (validates: known lesson codes only, 0–3 stars, boss excluded), `lib/cert-db.ts` (insert + auto-adds missing columns on first save), `db/schema.sql` (new columns), `app/admin/page.tsx` (Lessons column + CSV fields).
- Progress before certification is still session-only, so only lessons from the same browser session are counted.

**Setup (required for anything to be saved):**
1. Neon console → project → **Connect** → copy the pooled `postgresql://…` string.
2. Copy `.env.example` to `.env.local` and fill in `DATABASE_URL`, `SESSION_SECRET` (32+ random chars), `ADMIN_PASSWORD`.
3. Run `db/schema.sql` in Neon's SQL Editor (idempotent, safe to re-run).
4. Restart `npm run dev`. On Vercel, add the same three env vars and redeploy.
5. Test: pass the final boss fight, enter a name, check `/admin` or the Neon `certifications` table.

Full details and column meanings: README → "Database setup" and "What gets saved".

---

## Summary & Next Steps

| Area | Status | Notes |
| :--- | :--- | :--- |
| `npm run check` | **Passing** | 20 lessons, teacher guide, lesson/app audio, TypeScript (`tsc --noEmit`) |
| `npm run lint` | **Fails on third-party files** | Project code passes (`npx eslint app components lib`); errors come from example templates in `.claude/skills/` (gitignored). Add `.claude/**` to ESLint ignores to fix. |
| **Neon database** | **Action Needed** | No `DATABASE_URL` set locally yet, so certifications and game results aren't saved. See section 5. |
| `npm run build` | **Passing** | All 11 routes compile & prerender cleanly |
| **GitHub Push** | **Action Needed** | Latest PC-monitor layout fixes are uncommitted; commit & run `git push -u origin main` in Terminal (requires GitHub sign-in/PAT). |
| **Zip Exports** | **Optional Refresh** | Re-run zip command if you want the latest PC-monitor CSS fixes bundled into `computer-skills-shareable.zip` / `computer-skills-clean.zip`. |

### Quick Commands
```bash
# Run locally (first time: cp .env.example .env.local and fill it in)
npm install && npm run dev

# Verify health, lint, and build
npm run check && npm run lint && npm run build

# Commit latest layout polish & push to GitHub
git add . && git commit -m "Polish wide-monitor layout and add HANDOFF.md"
git push -u origin main
```
