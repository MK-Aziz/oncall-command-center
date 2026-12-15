# CLAUDE.md — On-Call Command Center (demo)

Handoff notes for any agent picking this up. Read this first, then `index.html` section by section.

## What this is
A **single-file, dependency-free** web dashboard (`index.html`, ~145 KB: inline CSS + one inline `<script>`) for a monthly
doctors' on-call roster. Built as a **demo** for the owner's friend, modelled on the owner's own command-center dashboard.
- Live: https://mk-aziz.github.io/oncall-command-center/  (GitHub Pages, `main` branch, repo root)
- Repo: https://github.com/MK-Aziz/oncall-command-center (public — Pages on the free plan needs it)
- The owner also keeps a copy of `index.html` on their desktop (not in the repo) — re-copy it after every release if asked.
- Arabic (RTL) is the default UI language, English toggle, light/dark themes, must work on desktop **and iPhone Safari**.

## Hard rules (do not break)
1. **All data is fictional.** Names, phones (`055xxxxxxx`), e-mails (`@oncall-demo.example`) are made up. The source was a real
   on-call roster for Dec 2026; **never commit real names, the original PDF, or any
   ministry logo/branding.** The seed keeps only the *pattern* (which fake doctor is on which shift).
2. **One file, no build, no dependencies, no network calls.** It must open from a plain URL and work offline.
3. **iPhone/old-Safari safe JavaScript.** Avoid: `Array.flat/flatMap`, object spread `{...x}`, `?.`, `??`, `.at()`, `replaceAll`,
   `structuredClone`, lookbehind regex, `Object.fromEntries`. (Array spread `[...x]` is fine.) Wrap risky browser APIs in try/catch.
   Give CSS fallbacks before `dvh`, `inset`, `inset-inline-*`. Inputs must be `font-size:16px` (iOS zoom).
4. **Never white-screen.** `render()` is wrapped; failures call `showFatal()` (error text + "reset saved data"). Keep it that way.
5. **Replies to the owner in English** (owner preference); UI text is bilingual.
6. Owner preference: **push straight to `main`, no PRs.** Commit as `MK-Aziz`. `gh` has two accounts logged in
   (another account is active, `MK-Aziz` owns this repo) → push with `GH_TOKEN=$(gh auth token -u MK-Aziz) git push origin main`
   and do **not** `gh auth switch`.
7. Colours come from the **dataviz skill's validated palette** (amber `#f2a600`, blue `#257de0`, rose `#ee7fac`; dark variants in
   CSS). Text never wears a series colour; shifts are also identified by letter/icon (M/E/N · ص/م/ل). If you change shift colours,
   re-run the validator (`node scripts/validate_palette.js "<hex,hex,hex>" --mode light --surface "#FFFFFF"` from the dataviz skill).

## Features (all implemented)
Tabs: **Today** (on duty now/next, countdown, simulate date/time) · **Month** (grid/list, print) · **Quarter** (3 mini-months,
coverage, per-doctor load) · **Timeline** (doctors × days) · **Vacations** (planner / list / balances) · **Doctors** (info sheet:
tap-to-call, tap-to-email) · **Workload** (chart/table, average line, balance score) · **Alerts**.
Editing: lock icon → demo PIN **1234** (changeable in Settings; a demo lock, not security). Add / replace / remove / swap
(tap, or drag on desktop) doctors on shifts, vacations, contact edits, add/remove doctors, shift times, rule limits, undo/redo (60),
change log, JSON import/export, ICS export, print. **Find cover**: after a vacation removes a doctor from shifts (or on any empty
shift) lists eligible substitutes sorted by fewest shifts this month, hiding anyone on leave / on another shift that day / with
no rest after a night shift; "Auto-fill all". Rules/alerts: empty shift, double-booked, no rest after night, leave clash, max
shifts, max consecutive days, reinforced (2-doctor) shift. Numbers are explained under every KPI + an "About & glossary" sheet.

## Code map (`index.html`)
Search for the `/* ====` banners in the `<script>`:
`i18n` (English string = key; `AR` map holds Arabic; `t(key, params)`) → `data` (seed, `DEC` December roster, `genMonth`
rotation generator, `seedState`, `load/save`) → `state` (`S` persisted, `U` UI-only, `mutate()` = the ONLY way to edit: checks
unlock, snapshots for undo, logs, clears caches `ALC`/`LVC`, saves, re-renders) → `domain` (alerts, stats, `onLeave/leaveOf`,
vacations helpers) → `cover finder` → `edit ops` → icons/chrome → views `vToday/vMonth/vQuarter/vTimeline/vDoctors/vWorkload/
vVacations/vAlerts` → `SHEETS` (modal sheets: day, pick, doc, docedit, assign, vac, cover, about, settings, log, sim, confirm, pin) →
`ACT` (click actions via `data-a` attributes, one delegated listener) → drag-and-drop → boot.
- Roster data: `S.months['YYYY-MM'] = {src:'official'|'projected', days:[ [ [ids],[ids],[ids] ] ... ]}` (3 shifts/day: morning 07:30–15:30,
  evening 15:30–23:30, night 23:30–07:30; a night shift belongs to the day it starts). Dec 2026 is `official`; Oct–Nov 2026 and
  Jan–Mar 2027 are `projected` (generated); any other month is created on demand ("Create from pattern").
- `S.vacations = [{id,doc,type: annual|sick|emergency|training|other, from, to (ISO dates), status: approved|pending, note}]`,
  `S.annualDays` (default 30). Old saves with `S.leaves` are migrated in `load()`; old phone formats are migrated once (`phone055`).
- Storage key `oncall-command-center-demo-v1` (localStorage, try/catch with in-memory fallback). Edits are per-device only.
- Weekend = Friday/Saturday. Week starts Sunday. Dates use Gregorian calendar via `Intl` (`ar-SA-u-ca-gregory-nu-latn`).
- Deep links: `#today #month #quarter #timeline #vacations #doctors #workload #alerts`.

## Adding a string
Write `t('English text')` and add `'English text':'النص العربي'` to the `AR` map. Missing keys silently show English. Quick coverage
check: extract `t('...')` keys with a regex and diff them against the `AR` keys (see git history of this file's author for the snippet).

## Testing (no iPhone/Safari available in dev) — `node tools/smoke.mjs`
Zero-dependency Chrome DevTools-Protocol helper in `tools/cdp.mjs` (set `CHROME=` if Chrome is elsewhere). The smoke test covers
every tab in AR+EN, overflow at 390px, unlock/edit/undo, vacation clash → Find cover, 055 phones, and an old-Safari simulation.
Gotchas: **headless Chrome has a minimum window width, so use `b.phone()` (device emulation) — never `--window-size=390`**;
`file://` pages share localStorage within one browser profile (the helper uses a fresh temp profile per launch); changing only
`#hash` does not reload (the app handles `hashchange`). Always render + look at screenshots before shipping UI changes.

## Release checklist
1. `node --check` the script (extract it) and run `node tools/smoke.mjs`.
2. Commit as MK-Aziz, `git push origin main` using the `MK-Aziz` token (see rule 6). Pages updates in ~1 min; it is cached
   ~10 min, so give the owner a cache-busted link (`/?v=N`).
3. Copy `index.html` to the owner's Desktop copy.

## Open items / status when this was handed off
- **iPhone load problem — UNCONFIRMED.** The owner reported "not loading on my phone". Most likely cause: opening the `.html`
  *file* from WhatsApp/Mail/Files (iOS Quick Look runs no JavaScript). Fixes shipped: noscript + self-revealing "open in Safari" link,
  on-screen error reporting, `flatMap`/object-spread removal (iOS ≤ 11/12), tap + vh/left/right fallbacks. Still waiting on the owner's
  screenshot / iPhone model + iOS version + how they opened it. If it persists, ask for exactly that before changing code.
- Dec 2026 transcription from the scanned PDF was done by eye and **not diff-checked against the PDF** — ask the owner to spot-check.
- Not done / ideas: Find-cover does not check "max consecutive days"; Vacations lives under "More" on phones (bottom bar fits 4 tabs);
  no real sync between devices (would need a backend); leave ICS export; edit-lock is a demo (client-side only); optional PWA manifest /
  apple-touch-icon for "Add to Home Screen".
