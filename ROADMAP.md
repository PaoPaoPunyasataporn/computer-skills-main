# Project Roadmap — ทักษะคอมพิวเตอร์ (Computer Skills / DigComp 3.0)

Plain-text, editable roadmap. Edit this file directly — check items off, move dates, add rows. No special format required, just markdown checkboxes and tables.

Last updated: 2026-10-25

---

## Status key

- ✅ Done
- 🚧 In progress
- 🔴 Known bug / broken
- ⬜ Not started

---

## 1. Now

| Status | Task | Notes |
|---|---|---|
| ✅ | Next.js security upgrade | `next` 16.2.10 → 16.4.3; `npm audit --omit=dev` now reports 0 vulnerabilities (was 6, 1 critical). Typecheck, lint and production build pass (2026-10-25) |
| ✅ | README rewritten | Now describes the real structure (`public/games`, areas 0–6, shared `_lib` engines, env vars) instead of the old `area1–5.html` layout |
| ✅ | Final boss fight wording | Home page, teacher guide and `content.ts` now say it tests the five basic-skills areas, not "every area" |
| 🔴 | Fill the remaining narration gaps | Report-only audit (`node scripts/gen-audio-edge.mjs --dry`, 2026-10-25): a few texts per lesson have no clip and stay silent (the browser voice is deliberately not used). Counts: `final-bossfight` 20 (mostly headings/labels + one explanation sentence), `unit3-keyboard-master` 12 (single Thai keycap characters), `ai04` / `ai07` / `ai09` / `ai11` / `unit6` / `unit8` 9 each, `unit1` and `unit4` 1 each. Cosmetic, nothing breaks. Fixing means editing lesson files and recording clips, so it was left alone on purpose |

---

## 2. Next

| Status | Task | Notes |
|---|---|---|
| ⬜ | Sweep other games for the same copy-paste bug class as the old `cols` crash | The engine is shared per family but each lesson embeds its own copy of some helpers |
| ⬜ | Decide star-scoring policy | Every game currently awards a flat 3 stars on any finish — intentional long-term, or should stars reflect performance everywhere? |
| ⬜ | Review overlap between lessons | Account creation and password safety appear in the Google Account, Email and Cyber Safety lessons; consider merging or shortening |
| ⬜ | Consider a custom domain | Some school networks block or throttle `*.vercel.app`; a custom domain avoids that |

---

## 3. Later (backlog, no fixed date)

| Status | Task | Notes |
|---|---|---|
| ⬜ | Broader device/browser testing pass | Especially audio autoplay behavior on iOS Safari |
| ⬜ | Persist competition results server-side beyond room lifetime | Currently in-memory + Neon dual backend, no long-term history |
| ⬜ | Accessibility pass on the boss fight's desktop-simulation screens | Confirm contrast/readability holds on all sub-screens |
| ✅ | AI literacy course | 9 lessons in 3 modules (foundations, working with AI, shaping AI and learning). Curriculum reference: `AI_CURRICULUM.md` |

---

## How to use this file

- Flip `⬜` → `🚧` → `✅` as you go, or just delete rows once done.
- Add new rows anywhere; the three sections are priority buckets, not hard deadlines — move rows between them freely.
