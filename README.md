# Contrib

Fill today's square. A premium, AMOLED-black habit tracker built around a GitHub-style
contribution graph — every completed habit lights up a square.

## Stack

React + TypeScript + Vite · Tailwind CSS · shadcn/ui (Radix primitives) · Framer Motion ·
Supabase (Auth, Postgres, Realtime) · React Query · React Router.

## 1. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. In the SQL editor, run `supabase/schema.sql` from this repo. It creates `profiles`,
   `habits`, and `contributions`, enables Row Level Security so users only ever see their
   own rows, adds a trigger that creates a `profiles` row on signup, turns on Realtime
   for `habits`/`contributions`, and creates a public `avatars` Storage bucket with
   per-user upload/update/delete policies.
3. Under **Authentication → Providers**, enable **Email** (on by default) and **Google**
   (add your OAuth client ID/secret — Supabase's docs walk through the Google Cloud
   Console steps).
4. Under **Authentication → URL Configuration**, add your local dev URL
   (`http://localhost:5173`) and your production URL to the redirect allow-list.
5. Copy your Project URL and anon public key from **Settings → API**.

## 2. Configure the app

```bash
cp .env.example .env
# then fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
```

## 3. Install and run

```bash
npm install
npm run dev
```

Open `http://localhost:5173`. Sign up, create a habit or two on Home, and tap complete —
watch the streak update and the day's square light up on the Contributions page
(open two tabs to see Realtime sync in action).

```bash
npm run build     # production build to dist/
npm run preview   # preview the production build locally
```

The service worker is enabled in dev mode too (via `devOptions.enabled` in
`vite.config.ts`), so the install prompt and offline behavior can be checked with
`npm run dev`. For the most representative test, use `npm run build && npm run preview`
and check your browser's install icon in the address bar, or Chrome DevTools →
Application → Manifest / Service Workers.

## Project structure

```
src/
  components/
    ui/            shadcn-style primitives (button, card, dialog, dropdown, toaster, ...)
    layout/         app shell: sidebar, top bar, mobile nav, page transitions
    habits/         habit card, create/edit dialog, icon map
    contributions/  the contribution graph + day-detail dialog
    common/         shared bits (streak flame, empty state, confirm dialog)
  contexts/AuthContext.tsx   Supabase auth session + sign in/up/out/reset
  services/                  all Supabase calls + input validation + friendly error mapping
  hooks/                     React Query hooks (caching, optimistic updates, realtime) — call services, never Supabase directly
  lib/                       supabase client, date/grid helpers, streak calculation
  pages/                     one file per route
  routes/ProtectedRoute.tsx  auth guards
supabase/schema.sql          tables, RLS policies, triggers, storage bucket, realtime publication
```

Business logic lives in `services/` (validation, Supabase queries, error mapping) and
`lib/` (streak math, date/grid math), completely separate from `hooks/` (caching and
state) and `components/`/`pages/` (presentation only). That split — plus the
`ServiceError` type every mutation error is wrapped in — is what makes toast messages
consistently friendly and makes it straightforward to layer on the planned future
features (XP, levels, achievements, widgets, an AI coach, health integrations, social
features, premium) without restructuring what's here.

## What's new in Phase 2

Phase 1 shipped the UI with working Supabase wiring already in place; this pass focused
on making that wiring production-grade without touching any visual design:

- **Services layer** (`src/services/`) — every Supabase call now goes through a typed
  service function with input validation and error mapping, instead of living inline in
  hooks or components.
- **Toasts** (`src/hooks/use-toast.ts` + `src/components/ui/toaster.tsx`) — every
  mutation (create/edit/delete habit, complete/undo, update username, upload avatar,
  sign out) now surfaces a short, friendly toast on success or failure. Raw
  Supabase/Postgres error messages are never shown — see `services/errors.ts` for the
  mapping table.
- **Avatar upload** — Profile now uploads to a Supabase Storage `avatars` bucket (hover
  the avatar to change it) and persists the public URL on the profile. Username is
  editable inline on the same page.
- **Confirm-before-delete** — deleting a habit now opens a confirmation dialog (styled
  identically to the existing modal system) instead of deleting instantly.
- **Contribution graph month navigation** — prev/next arrows page the graph's rolling
  6-month window back through history a month at a time, with a "Jump to today" shortcut;
  the heatmap itself, its colors, and its animations are unchanged.
- **Loading buttons** — the `Button` component gained a `loading` prop (spinner +
  auto-disable) used across every form and destructive action, replacing plain
  disabled-with-text-swap states.
- Folder layout adjusted to match the requested structure: `context/` → `contexts/`,
  new `services/`.

## What's new in Phase 3

This pass was refinement only — no visual redesign, no new features. Concrete fixes and
polish applied across the app:

**Bugs fixed**
- Dialogs (habit form, confirm-delete, day detail) had no horizontal margin on narrow
  phones — they touched the screen edges — and no max-height, so a tall dialog could
  overflow the viewport with the submit button unreachable. Both fixed; the close button
  now stays fixed in place while only the body scrolls.
- The habit-list "⋯" menu and the profile avatar/username edit affordances were
  hover-only (`opacity-0` until `:hover`), which made them **undiscoverable on touch
  devices** since there's no hover state — they're now always visible on mobile and
  reveal-on-hover only at desktop widths.
- Statistics and Profile pages returned an entirely different (shorter) layout while
  loading, so the page title/structure popped in after data arrived — a visible layout
  shift. Skeletons now match the final layout's shape.
- The contribution day-detail dialog silently dropped rows for contributions whose habit
  had since been deleted, so the header count ("3 contributions") could disagree with
  the number of rows shown. It now shows a "Deleted habit" row instead of hiding data.
- `ink-faint` (#5C5C5C) was below WCAG AA contrast (~3.1:1) against the black background
  for real text content like habit categories; nudged to #757575 (~4.6:1). Barely
  perceptible, passes AA.
- Realtime contribution sync and the auth context were keying effects/memoization off
  whole `user`/`session` objects, which Supabase replaces on every token refresh
  (~hourly) — causing an unnecessary channel resubscribe each time. Now keyed off the
  stable `user.id` primitive instead.
- Removed a dead, unused `fill-square` Tailwind keyframe (the real fill animation is
  done via Framer Motion) and wired up an unused `shadow-glow` token as the primary
  button's hover treatment instead of leaving it defined but unused.

**UX/accessibility**
- Every icon-only control now has an `aria-label`; every purely decorative icon is
  `aria-hidden`. Category/icon/color pickers in the habit form are labeled groups.
  Nav landmarks are distinguished (`aria-label="Primary"`), toasts are announced via
  `role="status"`/`aria-live`, and inline form errors use `role="alert"`.
- Toasts now pause their auto-dismiss timer on hover/focus so they don't disappear
  mid-read, and errors stay up longer (7s) than success messages (4s).
- Every list/data page (`Home`, `Contributions`, `Statistics`) now has a real inline
  error state with a **Try again** button, on top of the toast — a toast alone
  disappears after a few seconds and doesn't help if the user looks back later.
- Home now shows a compact contribution graph preview (reusing the existing component)
  so the graph is visible on the dashboard, not just its own page — addressing the
  "user should immediately notice the contribution graph" hierarchy goal.

**Performance**
- `HabitCard` and the contribution-graph squares are memoized with stable callbacks
  (`useCallback`) from their parents, so completing one habit no longer re-renders every
  other habit card in the list.
- Every route is now lazy-loaded (`React.lazy` + `Suspense`) — the sidebar/top bar/mobile
  nav stay mounted during in-app navigation while only the page content shows a brief
  skeleton; only the auth pages show a full-screen fallback, since they load before the
  app shell exists.
- Centralized query error handling (`QueryCache.onError`) replaces one-off handling per
  page, and only fires when there's no cached data to fall back on — a background
  refetch blip stays silent instead of interrupting the user.

## What's new in Phase 5 (installable PWA + final QA)

**Installable PWA**, via `vite-plugin-pwa`:
- Manifest (`name`/`short_name`: Contrib, `display: standalone`, `orientation: portrait`,
  theme/background color matching the app's true-black surface) is generated at build
  time from `vite.config.ts` — there's no hand-written `manifest.json` to keep in sync.
- Icon set in `public/`: 192×192 and 512×512 standard icons, separate maskable variants
  with the extra safe-zone padding maskable icons need, and a solid-background Apple
  touch icon. All five were generated to match the app's actual palette — a 3×3 grid of
  contribution-graph squares building toward an ember "today" square, since the graph is
  explicitly the app's identity, rather than a generic placeholder glyph.
- Service worker precaches the app shell, JS/CSS bundles, and fonts (`generateSW` /
  Workbox `CacheFirst` for Google Fonts, `StaleWhileRevalidate` for the stylesheet).
  Supabase API calls are deliberately **not** cached — habit/contribution data needs to
  stay live, not served stale from a service worker.
- `navigateFallback` points at the cached `index.html` (not a static offline page) so
  in-app routes actually work offline via the real, already-loaded app and whatever
  React Query already has cached — a static "you're offline" page would otherwise hide a
  perfectly working cached app behind a dead end. `public/offline.html` is still
  precached as a standalone page for the (rare, first-visit-with-no-network) case where
  the shell was never cached at all.
- Update flow: `registerType: "prompt"` — a new version is fetched in the background but
  not silently activated. `src/components/PwaUpdatePrompt.tsx` shows a persistent
  (non-auto-dismissing) "Update available → Reload" banner instead, since swapping the
  app shell under an active user without asking could lose in-progress state like an
  open habit-creation form.
- iOS-specific meta tags (`apple-mobile-web-app-capable`, status bar style, touch icon)
  are added directly in `index.html` since the plugin doesn't inject those automatically.

**Final code-quality pass**: removed a fully dead code path (`useUndoCompleteHabit` +
its service method) that was never wired to any click handler in any phase of this
project — confirmed via a full unused-import/unused-file sweep of the codebase rather
than assumption.

## What's new in Phase 4 (mobile-first pass)

Same visual identity, same components — this pass made the app feel native on phones
without touching branding, colors, typography scale, icons, or the desktop layout.

**Dialogs → bottom sheets on mobile.** Below the `sm` breakpoint (640px), every dialog
(habit form, delete confirmation, day detail) now slides up from the bottom edge as a
full-width sheet with rounded top corners, a drag-handle affordance, `max-h-90dvh` with
internal scrolling, and a sticky action row pinned to the bottom (respecting
`env(safe-area-inset-bottom)` for iPhone home-indicator devices). At `sm`+ it's the same
centered modal as before — the switch is purely a `useMediaQuery` check in one shared
`DialogContent` component, so every dialog in the app got this automatically.

**Real bugs fixed, not just spacing:**
- Every text input used `text-sm` (14px), which triggers iOS Safari's page-zoom on focus
  — a well-known, jarring mobile bug. Inputs are now 16px on mobile (`sm:text-sm` reverts
  to the original 14px at desktop widths, so desktop is pixel-identical).
- `min-h-screen`/`h-screen` (100vh) don't account for mobile browser chrome
  showing/hiding as you scroll, causing content to jump or get clipped. Switched to
  `dvh` (dynamic viewport height) throughout.
- Icon-grid and color-palette pickers in the habit form could overflow at 320px with the
  original column counts; grid is now 5-wide on mobile / 6-wide at `sm`+ (verified against
  the actual pixel math, not just "looks fine").
- Most interactive controls (habit complete button, card menu trigger, dialog close,
  dropdown items, icon-size buttons) were well under the 44×44px touch-target minimum.
  Fixed via responsive sizing that reverts to the original (smaller) size at `sm`+, so
  desktop mouse-driven UI is unchanged — and via an "invisible padding" trick for a few
  controls (color swatches, profile avatar badge) where growing the *visible* element
  would have changed the look: the tap target grows, the visible dot/badge doesn't.

**Dashboard reordered** to Greeting → Progress/streak → Contribution graph preview →
Today's habits, per the requested hierarchy — graph preview reuses the same
`ContributionGraph` component already built for the Contributions page.

**Contribution graph**: cells and gaps are marginally larger on mobile for touch comfort
(`sm:` reverts to the exact original 12px/3px on desktop), tooltip now has
`collisionPadding` so it doesn't get clipped near screen edges, and the existing
scroll-fade mask signals when horizontal scroll is actually needed (it usually isn't
needed for the 12-week dashboard preview, only the 26-week full graph).

**Navigation**: bottom tab bar gets a clearer active state (background pill behind the
icon, not just a color change), safe-area padding on both the top bar and bottom nav,
and the app shell's bottom padding accounts for the safe-area inset so content never
sits under the tab bar or a phone's home-indicator area.

**Typography**: page headings are `text-xl sm:text-2xl` (were a fixed `text-2xl`) so
they don't dominate a small screen; long usernames/emails/habit titles get `break-words`
or `truncate` + a native `title` tooltip so they can't break card layouts.

## Design notes

True black (`#000000`) surfaces throughout, not just dark gray, with hairline `#1F1F1F`
borders for structure. Stats and counts are set in JetBrains Mono for a precise,
dev-tool feel that nods to the GitHub/LeetCode inspiration; UI text is Inter. The one
signature accent color is a warm amber ("ember"), reserved for the streak flame, primary
actions, and a slow pulse ring on today's unfilled square — the one moment in the app
meant to pull your eye and get you to complete a habit. The contribution graph itself
uses the conventional green scale, since that reads instantly as "GitHub-style" to
anyone familiar with it.

## Known limitations

- Google OAuth requires you to configure the provider in your own Supabase project
  (client IDs can't be bundled into a shared codebase).
- No offline support — actions require a live connection to Supabase.
- Icon/color/category choices are fixed lists (by design — "keep it simple" per spec).
