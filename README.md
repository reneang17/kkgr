# Khenchen Konchog Gyaltshen Rinpoche Archive (`kkgr`)

Digital archive, landing site, and interactive video teaching platform preserving the Dharma teachings of Most Venerable **Khenchen Konchog Gyaltshen Rinpoche** (note spelling: **Gyaltshen**) and the Drikung Kagyu lineage.

> **For AI Assistants & Contributors:** This document is the authoritative architectural map for this repository. Read the **Deployment Constraint**, **Architecture**, and **Invariants** sections before modifying files.

---

## 1. Quick Start & Commands

Requires Node.js (ESM `"type": "module"`).

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite dev server at `http://localhost:3000` |
| `npm run build` | Build production multi-page bundle into `dist/` (and copy course runtime assets) |
| `npm run preview` | Preview the `dist/` build locally at `http://localhost:3000` |
| `npm test` | Run all 5 zero-dependency Node test suites |

### What `npm test` Verifies

1. [`jewel/tests/slide-layout.test.js`](jewel/tests/slide-layout.test.js) — Deterministic 16:9 canvas selection, typography bounds, monotonicity, title-safe inset clearance.
2. [`jewel/tests/slide-utils.test.mjs`](jewel/tests/slide-utils.test.mjs) — Slide factory descriptor contracts (no rem font sizes, refuge/dedication gating, chant audio metadata).
3. [`jewel/tests/assets.test.mjs`](jewel/tests/assets.test.mjs) — Every slide image, chant audio file, and PDF handout referenced by every registered lesson exists and is non-empty under `jewel/`.
4. [`jewel/tests/shared-utils.test.mjs`](jewel/tests/shared-utils.test.mjs) — Shared timestamp parsing/formatting (`jewel/utils/time.js`) and relative URL resolution (`shared/site-config.js`).
5. [`worker/tests/password-gate.test.mjs`](worker/tests/password-gate.test.mjs) — Shared-password gate: locked addresses, sign-in, cookie forgery and expiry.

Always run `npm test && npm run build` after changes.

---

## 2. Critical Deployment Constraint (Three Serving Modes)

This site is intentionally built with **vanilla HTML, CSS, and native ES modules** (no React/TypeScript/JSX runtime) so it works **identically** in all three environments:

1. **Vite dev server** (`npm run dev`)
2. **Vite production build** (`npm run build` → `dist/`, configured with `base: './'`)
3. **Static repo-root hosting** (e.g., GitHub Pages serving the repo root directly without a build step, including at a subpath like `/kkgr/`)

**Rules that keep all three modes working:**
- Use **relative URLs** (`./...`, `../...`), never root-absolute paths (`/images/...`, `/jewel/...`).
- When referencing a static image from a **JavaScript module**, resolve it with `new URL('../images/logo.png', import.meta.url).href` so both native browsers and Vite's bundler resolve/hash it automatically.
- Do **not** introduce TypeScript, JSX, Vite-only virtual modules, or compile-time HTML transforms that break direct repo-root serving.
- Course runtime assets (`slides/`, `audio/`, `handouts/`) live under `jewel/` and are copied to `dist/jewel/` by `copyCourseAssets()` in [`vite.config.js`](vite.config.js).

---

## 3. Repository Structure

```text
kkgr/
├── index.html                        # Main landing page
├── daily-reflection.html             # Daily Reflection & thematic reflections treasury
├── package.json                      # ESM project ("type": "module"), scripts, Vite devDependency
├── vite.config.js                    # Multi-page build (index, daily-reflection, jewel/index, jewel/watch) + asset copy
├── README.md                         # This guide
│
├── shared/                           # Site-wide foundation shared across ALL pages
│   ├── tailwind-config.js            # Single source of truth for Tailwind colors, fonts, spacing
│   ├── site.css                      # Shared base body typography, Material Symbols defaults, utilities
│   ├── site-config.js                # Pure data: brand, nav links, Practice dropdown, footer columns + resolveSiteHref()
│   └── site-chrome.js                # Renders #site-header & #site-footer, wires scroll shadow & mobile menu
│
├── landing/                          # Landing page (index.html) scripts
│   └── landing.js                    # Boots site chrome, scroll reveal, unified crossfade carousels, poster lightbox
│
├── reflections/                      # Daily Reflection page (daily-reflection.html) data & UI
│   ├── reflections-data.js           # Pure data: curated reflections, themes, getDailyReflectionIndex()
│   ├── quote-canvas.js               # Deterministic 1:1 square logical canvas (800x800, equal 140px margins) & auto-paginator
│   ├── reflection-page.css           # Scoped styles for the 1:1 square Plus Jakarta Sans justified page sheet
│   └── reflections.js                # Boots site chrome, 1:1 quote canvas, multi-page menu, 1-min timer, theme filters, grid
│
├── jewel/                            # Interactive course: "The Jewel Ornament of Liberation"
│   ├── index.html                    # Course curriculum overview (forwards legacy ?lesson= links to watch.html)
│   ├── watch.html                    # Interactive video player page (?lesson=<id>)
│   ├── course-landing.js             # Renders lesson cards from lessons/index.js (does NOT import player.js)
│   ├── watch-chrome.js               # Breadcrumb, "Teaching N of M" badge, subtitle, prev/next lesson navigation
│   ├── player.js                     # Core YouTube IFrame adapter, 100ms timeline loop, overlays, chapters, fullscreen, chants
│   ├── player.css                    # Scoped stylesheet (.kkgr-player-scope) harmonized with archive design tokens
│   ├── slide-layout.js               # Deterministic 16:9 canvas FIT + uniform SCALE engine (owns all slide font sizes)
│   ├── utils/
│   │   └── time.js                   # Shared parseTimestamp() & formatTime()
│   ├── slide-utils/                  # Pure-data slide descriptor factories
│   │   ├── index.js                  # Public re-exports + window back-compat shim
│   │   ├── announcement.js           # Lower-third burgundy banner (does not pause)
│   │   ├── coming-up.js              # Pre-topic stopping slide (full-bleed artwork)
│   │   ├── takeaways.js              # Post-topic stopping slide (frosted card)
│   │   ├── final-slide.js            # Closing "Thank you" stopping slide
│   │   ├── image-slide.js            # Full-frame image stopping slides: imageSlide(), refuge(), dedication()
│   │   ├── generic.js                # Generic stoppingSlide(), timedPanel(), segment()
│   │   └── reading-time.js           # WPM reading duration estimator & argument normalizer
│   ├── lessons/                      # Pure-data lesson descriptors (no DOM, no player calls)
│   │   ├── index.js                  # Lesson registry (LESSONS map, DEFAULT_LESSON_ID, lessonUrl, resolveLessonId, loadLesson)
│   │   ├── credits.js                # Reusable third-party image/text acknowledgements
│   │   └── jewel-ornament-01..07.js  # Individual teaching descriptors (videoId, segments, slides, credits, handout)
│   ├── slides/                       # Slide artwork (coming-up-bg.png, takeaways-bg.png, refuge.webp, dedication.webp, slide-1.png)
│   ├── audio/                        # Chant recordings (refuge.mp3, dedication.mp3)
│   ├── handouts/                     # Printable PDF handouts (jewel-ornament-01..07-points-to-remember.pdf)
│   └── tests/                        # Zero-dependency Node test scripts
│
├── wrangler.jsonc                    # Cloudflare Workers settings for the live site
├── worker/                           # Shared-password gate in front of the Cloudflare site (Section 9)
│
├── course/                           # Forwarding pages only: old /course/ links → /jewel/
│
└── images/                           # Site-wide static images (hero, biography, study-practice, announcements, syllables, icons, logo)
```

---

## 4. Architecture Overview

### 4.1 Shared Site Foundation (`shared/`)

Every HTML page includes:
1. Tailwind Play CDN (`https://cdn.tailwindcss.com`), Google Fonts, and Material Symbols Outlined.
2. `<link rel="stylesheet" href=".../shared/site.css" />`
3. Declarative chrome mount points (with `min-h-[80px]` on the header to prevent layout shift):
   ```html
   <header id="site-header" data-root="." data-page="index.html" data-active="welcome"
       class="bg-[#F7F1E5] border-b border-[#E5DEC9] top-0 z-50 sticky transition-shadow min-h-[80px]"></header>
   ...
   <footer id="site-footer" class="bg-surface-container-high border-t border-outline-variant mt-auto"></footer>
   ```
4. A page entry module (`landing/landing.js`, `jewel/course-landing.js`, or `jewel/watch-chrome.js`) that imports `shared/tailwind-config.js` and calls `initSiteChrome()`.

`initSiteChrome()` reads `data-root`, `data-page`, `data-active`, and `data-active-practice` from `#site-header`, translates every repo-root path in `shared/site-config.js` via `resolveSiteHref()`, renders the desktop nav + Practice dropdown + mobile drawer + footer, and wires scroll-shadow and keyboard/click-outside menu controls.

### 4.2 Landing Page (`index.html` + `landing/landing.js`)

Sections in DOM order:
1. **Header** (`#site-header`, rendered by `shared/site-chrome.js`)
2. **Hero** — Deep Royal Blue (`#043380`), stationary Tibetan HUM backdrop (`images/hum.png`), headline, CTAs (`See News` → `news.html`, `Daily Reflection` → `daily-reflection.html`), and 3-photo crossfade carousel (`[data-hero-slide]`, `[data-hero-dot]`).
3. **Study, Reflection & Practice** (`#pathways`) — Contemplative maroon quote banner (`[data-study-quote]`) paired with 5-photo ambient carousel (`[data-study-photo]`), followed by 5 pathway cards featuring the OM MANI PADME HUM seed syllables (`Vajra Publication`, `Listen`, `The Jewel Ornament of Liberation`, `Reflect`, `Meditate`). The `Vajra Publication` card links out to `https://www.vajrapub.com/` across the card body, while its `About Vajra Pub` footer links to `vajra-publications.html`.
4. **Biography** (`#about`) — Monastic burgundy (`bg-primary-container`) with archival portraits, bio summary, and quote from Tashi Samdup.
5. **Announcements** (`#announcements`) — Monastic saffron (`#FAB75F`), 3 poster cards with an accessible full-poster lightbox modal (`#poster-lightbox`). Note: `openPoster()` resolves the active card `<img>` URL directly so it works with Vite-hashed production builds as well as static hosting.
6. **Support the Living Archive** (`#support`) — Sacred offerings image, fund cards, and donation CTA.
7. **Footer** (`#site-footer`, rendered by `shared/site-chrome.js`).

All three carousels share `initCrossfadeCarousel()` in `landing/landing.js`, which honors `prefers-reduced-motion`.

### 4.3 Interactive Course System (`jewel/`)

The course is cleanly split into **4 decoupled layers**:

| Layer | Files | Responsibility |
| --- | --- | --- |
| **1. Pure Content Data** | `jewel/lessons/*.js`, `jewel/lessons/credits.js`, `jewel/slide-utils/*.js` | Video IDs, timestamps, segments, slide descriptors, credits, handout paths. Zero DOM or CSS. |
| **2. Slide Layout Model** | `jewel/slide-layout.js` | Deterministic 16:9 logical canvas (`1600×900` full, `1200×675` medium, `900×506.25` compact). Bisects a monotonic fit parameter `f ∈ [0.70, 1.00]` to fit content, then uniformly scales the canvas via CSS transform. |
| **3. Player Engine** | `jewel/player.js`, `jewel/player.css` | YouTube IFrame API adapter, 100ms timeline sync loop, stopping-slide queue, lower-third announcements, timed side panels, segments list & chapters drawer, custom scroll indicator, chant `<audio>` playback, native + iOS pseudo-fullscreen. |
| **4. Course Site Chrome** | `jewel/course-landing.js`, `jewel/watch-chrome.js` | Curriculum grid on `jewel/index.html`; breadcrumb, teaching counter, and prev/next navigation on `jewel/watch.html`. |

**Slide priority when timestamps collide (`< 0.2s` apart):**
`takeaways` (1) → `coming-up` (2) → `final` (3) → `image`/`refuge`/`dedication` (4) → other stopping slides (5) → `announcement` (6, deferred until video resumes) → timed side panels (7).

**Special slide behaviors:**
- `refuge()` sets `openFromSegment: true, onTimeline: false, segmentPlacement: 'before'` — offered above "Start of the Video" as an optional invitation; never auto-fires on play.
- `dedication()` sets `openFromSegment: true, onTimeline: true, segmentPlacement: 'after'` — fires at the end of the teaching *and* can be opened directly from the segments list.
- Inline `*text*` in slide bullets or credit notes renders as `<em>text</em>` safely via DOM text nodes (`appendWithEmphasis`), never `innerHTML`.

---

## 5. Non-Negotiable Invariants (Read Before Editing)

1. **Slide typography sizes live ONLY in `jewel/slide-layout.js`.** Never add fixed or `rem`/`cqw` font sizes to `.slide-heading`, `.slide-bullets`, or `.slide-label` in `jewel/player.css`, and never return default `rem` sizes from `jewel/slide-utils/*` factories (`slide-utils.test.mjs` enforces this).
2. **Lesson files stay pure data.** Never access `document`, `window`, or player internals inside `jewel/lessons/*.js`.
3. **Player CSS stays scoped under `.kkgr-player-scope`.** Tailwind Play CDN injects Preflight resets at runtime; the `.kkgr-player-scope` prefix guarantees player rules win specificity.
4. **Never enable YouTube's native fullscreen (`fs: 0` in `player.js`).** YouTube's iframe fullscreen hides all DOM slide overlays and chapters menus; the player's own fullscreen controller (with iOS Safari pseudo-fullscreen fallback) must remain the only fullscreen path.
5. **Never import `player.js` in `jewel/course-landing.js`.** The course overview page must stay lightweight and must not load the YouTube IFrame API.
6. **Image slides use `imageFit: 'contain'`** by default so text baked into Refuge/Dedication artwork is never cropped.
7. **Asset resolution in `player.js`:** Slide background URLs are resolved against `document.baseURI` (`new URL(url, document.baseURI).href`) before writing `--slide-bg` so relative `slides/...` paths work even when `player.css` is extracted into `dist/assets/*.css`.
8. **Legacy links:** Keep the inline redirect script at the top of `jewel/index.html`, which forwards `?lesson=<id>` links to `watch.html`. The pathway used to live at `/course/`; `course/index.html` and `course/watch.html` only forward old links and bookmarks to `/jewel/` (keeping `?lesson=`).

---

## 6. Recipes for Common Changes (AI Playbook)

### Update Top Navigation or Footer Links
Edit [`shared/site-config.js`](shared/site-config.js). Author all internal paths relative to the repo root (e.g., `'index.html#about'`, `'jewel/index.html'`, `'news.html'`). Every page automatically gets the updated nav/footer.

### Change Colors, Fonts, or Spacing Tokens
Edit [`shared/tailwind-config.js`](shared/tailwind-config.js) (for Tailwind utilities across all pages) and, if styling the course player chrome, the `--kp-*` custom properties at the top of [`jewel/player.css`](jewel/player.css).

### Add a New Standalone Page (e.g. `news.html` or `biography.html`)
1. Create the HTML file (e.g., `news.html` at root, or `section/index.html` in a subdirectory).
2. Include Tailwind CDN, Google Fonts, Material Symbols, and `<link rel="stylesheet" href="./shared/site.css" />` (adjust `../` for subdirs).
3. Add `<header id="site-header" data-root="." data-page="news.html" data-active="news" class="bg-[#F7F1E5] border-b border-[#E5DEC9] top-0 z-50 sticky transition-shadow min-h-[80px]"></header>` and `<footer id="site-footer" class="bg-surface-container-high border-t border-outline-variant mt-auto"></footer>`.
4. Add a small page module that imports `shared/tailwind-config.js` and calls `initSiteChrome()`.
5. Register the new HTML entry point in `build.rollupOptions.input` inside [`vite.config.js`](vite.config.js).
6. Update [`shared/site-config.js`](shared/site-config.js) to link to the new page.

### Add a New Teaching to *The Jewel Ornament of Liberation*
1. Create `jewel/lessons/jewel-ornament-08.js` following the exact structure of [`jewel/lessons/jewel-ornament-01.js`](jewel/lessons/jewel-ornament-01.js) (import factories from `../slide-utils/index.js` and shared credits from `./credits.js`).
2. Add the printable PDF (if any) to `jewel/handouts/jewel-ornament-08-points-to-remember.pdf` and any new slide artwork/audio to `jewel/slides/` or `jewel/audio/`.
3. Import and register the lesson in [`jewel/lessons/index.js`](jewel/lessons/index.js) inside `LESSONS` (insertion order controls display order and prev/next navigation).
4. Run `npm test` — `assets.test.mjs` will verify every referenced file exists and is non-empty.
5. **Nothing in `player.js`, `course-landing.js`, or `watch-chrome.js` needs to change.**

### Add a Second Course Series in the Future
1. Either create a new directory (e.g., `courses/<slug>/`) with its own `index.html`, `watch.html`, and `lessons/` registry reusing `shared/` and the course player engine, **or** generalize `jewel/lessons/index.js` into a series registry keyed by `?course=<slug>&lesson=<id>`.
2. Add any new HTML entry points to `vite.config.js` and link the new series in `shared/site-config.js` (under `practiceItems`).

### Add or Update Announcements / Carousels on `index.html`
- **Hero photos:** Add/edit `[data-hero-slide]` items and matching `[data-hero-dot]` buttons inside the Hero section of `index.html`.
- **Study & Practice photos/quotes:** Add/edit `[data-study-photo]` or `[data-study-quote]` elements inside `#pathways` in `index.html`.
- **Announcements:** Add/edit `<article>` cards inside `#announcements` in `index.html` with `data-open-poster`, `data-poster-title`, `data-poster-meta`, `data-poster-link`, and `data-poster-link-label`.

---

## 7. Design System Reference

Originated from a Google Stitch design (**Project:** Khenchen Konchog Gyaltshen Archive `5442178644354454007`) inspired by a quiet library and meditation hall.

### Key Colors (`shared/tailwind-config.js`)

| Role | Token | Hex | Usage |
| --- | --- | --- | --- |
| Deep Burgundy | `primary` / `primary-container` | `#7c0f2e` | Primary actions, Biography, Jewel Ornament card/hero |
| Royal Blue | `monastic-blue` / `hero-blue` | `#032a6e` / `#043380` | Header brand/nav, Hero stage |
| Monastic Navy | `monastic-navy` | `#1a2744` | Study card, section headings |
| Forest Green | `monastic-forest` | `#285e51` | Reflect card |
| Monastic Saffron / Gold | `monastic-saffron` / `monastic-gold` | `#fab75f` / `#f7c343` | Meditate card, Announcements, Hero CTA, player accents |
| Warm Parchment | `surface` / `parchment-nav` | `#fbf9f4` / `#f7f1e5` | Page canvas, sticky header |
| Parchment Border | `parchment-border` / `outline-variant` | `#e5dec9` / `#ddbfc2` | Card borders, dividers |
| Ink / Muted Text | `on-surface` / `on-surface-variant` | `#1b1c19` / `#574143` | Primary & secondary body copy |

### Fonts (Google Fonts CDN)

- **EB Garamond** — Primary headings and editorial body copy across the site.
- **Inter** — UI labels, buttons, badges, player controls (`font-label-md`).
- **Bitter** (italic) — Contemplative quotes in the Study & Practice banner (`font-bitter`).
- **Crimson Pro** — Slide headings and bullets inside the 16:9 course player stage (`jewel/watch.html`).
- **Material Symbols Outlined** — Site-wide UI icons.

### External Runtime Dependencies

The site loads these external CDNs at runtime:
- `https://cdn.tailwindcss.com` (Tailwind CSS v3 Play CDN)
- `https://fonts.googleapis.com` (Google Fonts & Material Symbols)
- `https://www.youtube.com/iframe_api` & `https://i.ytimg.com` (course player video & thumbnails)

---

## 8. Known Placeholders & Archival Assets

Keep these in mind so future work builds smoothly on them:
- **Planned pages not yet created:** `news.html` (linked from the Hero `See News` CTA and Announcements section on `index.html`; the header `News` link currently scrolls to `#announcements`), `vajra-publications.html` (linked from `About Vajra Pub` on the Vajra Publication card), full Biography page (`Read Full Biography` button in `#about`), dedicated Support/Donations page (`Make an Offering` button in `#support`), and dedicated Listen/Meditate pages (those pathway cards currently link to `jewel/index.html`).
- **Footer links** (Institutional Links, Terms of Use, Privacy Policy) currently point back to `index.html` or `index.html#support` until final external/legal URLs are provided.
- **Kept archival/alternate media** under `images/` (not deleted because they are unique source/alternate assets): `images/hero-slide-2-HQ.png` (high-res master of hero slide 2), `images/hero-portrait.jpg`, `images/hero-symbol.png`, `images/brush-mask.mp4`, `images/icons/training-wish.png`, light/dark alternate training icons, and `jewel/slides/slide-2.png`.

---

## 9. Site Password (Cloudflare, While in Development)

[`worker/index.js`](worker/index.js) asks for one shared password before Cloudflare serves any page, image or PDF. It remembers a visitor for 30 days. [`wrangler.jsonc`](wrangler.jsonc) sends every request through it first, so each file counts toward the Workers free plan's daily request limit.

The live site is https://khenchenrinpoche.com (and `www`); the domain is connected to the `kkgr-modern` Worker in the Cloudflare dashboard, and the old `workers.dev` address is off.

The password only covers the Cloudflare site. GitHub Pages and the Vite dev server are not locked.

- **Set or change the password:** Cloudflare dashboard → Workers & Pages → `kkgr-modern` → Settings → Variables and Secrets → Add → type **Secret**, name `SITE_PASSWORD`. Changing it signs everyone out. Use type Secret, not Text, so nobody can read it back in the dashboard. Never put it in this repository. While it is missing, the site stays locked.
- **Try it locally:** put `SITE_PASSWORD=something` in `.dev.vars` (git-ignored), then run `npx wrangler dev`.
- **Open the site to everyone (launch):** in `wrangler.jsonc`, delete `main`, `assets.binding` and `assets.run_worker_first`; then delete `worker/` and its entry in the `test` script in `package.json`.
