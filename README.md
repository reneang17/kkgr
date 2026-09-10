# Khenchen Konchog Gyaltsen Rinpoche Archive

A digital archive and landing page dedicated to preserving the wisdom teachings of the Most Venerable Khenchen Konchog Gyaltsen Rinpoche and the Drikung Kagyu tradition of Tibetan Buddhism.

**Live:** `http://localhost:3000` (dev server)
**Repository:** [github.com/reneang17/kkgr](https://github.com/reneang17/kkgr)

---

## Quick Start

```bash
npm run dev
```

Opens a local server at `http://localhost:3000`. No build step required.

---

## Project Structure

```
kkgr/
├── index.html          # Single-page landing page
├── course/
│   ├── index.html      # Course series index page
│   └── chapter-1.html  # Chapter 1 interactive video page with H5P loader
├── css/
│   └── tokens.css      # Extracted design tokens and base CSS styles
├── h5p/
    └── chapter-1/      # Unzipped .h5p export directory
├── images/
│   ├── hero-portrait.jpg       # Khenchen Rinpoche portrait
│   └── sacred-offerings.jpg    # Offerings image
└── README.md
```

### Current Architecture: Static Single-File HTML

The entire site lives in **one file** (`index.html`). This file contains:

1. **Tailwind CSS config** (lines 11–101) — loaded via CDN Play script
2. **Custom CSS** (lines 103–120) — body defaults, Material Icons config, utility classes
3. **HTML sections** (lines 122–343) — all page content as semantic `<section>` elements
4. **JavaScript** (lines 344–373) — scroll shadow + intersection observer animations

There is **no build pipeline**, no bundler, and no framework. Tailwind is loaded from the CDN at runtime.

---

## Technology Stack

| Layer        | Technology                  | Notes                                                  |
| ------------ | --------------------------- | ------------------------------------------------------ |
| **CSS**      | Tailwind CSS v3 (CDN Play) | Runtime JIT via `cdn.tailwindcss.com`                   |
| **Fonts**    | Google Fonts                | EB Garamond (serif headings/body), Inter (labels/UI)    |
| **Icons**    | Material Symbols Outlined   | Google variable icon font                               |
| **Server**   | `serve` (Vercel)            | Zero-config static file server via npx                  |
| **JS**       | Vanilla JavaScript          | IntersectionObserver for scroll animations               |

### External CDN Dependencies

These are loaded at runtime from external CDNs. **If any go offline, the site breaks:**

```
https://cdn.tailwindcss.com?plugins=forms,container-queries   → Tailwind JIT
https://fonts.googleapis.com/css2?family=EB+Garamond          → Serif font
https://fonts.googleapis.com/css2?family=Inter                → Sans-serif font
https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined → Icons
```

> **Production note:** The Tailwind CDN Play script is explicitly [not recommended for production](https://tailwindcss.com/docs/installation/play-cdn). A migration to a proper build pipeline (see [Future: Routing & Framework Migration](#future-routing--framework-migration)) is required before production deployment.

---

## Design System

The design system follows **Material Design 3** color token naming conventions, customized for a scholarly Buddhist archive aesthetic.

### Color Palette

All colors are defined in the Tailwind config (`tailwind.config.theme.extend.colors`):

| Token                    | Hex       | Usage                                                |
| ------------------------ | --------- | ---------------------------------------------------- |
| `primary`                | `#7c0f2e` | **Deep Burgundy** — buttons, accents, branding       |
| `primary-container`      | `#7c0f2e` | Burgundy section backgrounds (lineage, sutras card)   |
| `on-primary`             | `#ffffff` | Text on burgundy backgrounds                          |
| `secondary`              | `#3f5aab` | **Monastic Blue** — footer headings                   |
| `tertiary`               | `#3c2300` | **Dark brown** — text on saffron backgrounds          |
| `surface`                | `#fbf9f4` | **Warm Ivory/Parchment** — main canvas                |
| `on-surface`             | `#1b1c19` | Primary body text                                     |
| `on-surface-variant`     | `#574143` | Secondary/muted text                                  |
| `outline-variant`        | `#ddbfc2` | Borders and dividers                                  |
| `error`                  | `#ba1a1a` | Error states                                          |

#### Inline Colors (not in Tailwind config)

Some section backgrounds use inline `style` attributes instead of Tailwind tokens:

| Color       | Element                          | Notes                             |
| ----------- | -------------------------------- | --------------------------------- |
| `#244191`   | Hero section background          | Monastic blue                     |
| `#1A2744`   | Tantras pathway card             | Dark navy blue                    |
| `#285E51`   | Oral Instructions pathway card   | Forest green                      |
| `#FAB75F`   | Lineage pathway card + Recent Discoveries section | Saffron/gold   |

> **Refactoring opportunity:** These inline colors should be added to the Tailwind config as named tokens (e.g., `hero-blue`, `saffron`) for consistency.

### Typography

| Token              | Font           | Size  | Weight | Usage                       |
| ------------------ | -------------- | ----- | ------ | --------------------------- |
| `display-lg`       | EB Garamond    | 48px  | 600    | Hero title (desktop)        |
| `display-lg-mobile`| EB Garamond    | 32px  | 600    | Hero title (mobile)         |
| `headline-md`      | EB Garamond    | 32px  | 500    | Section headings            |
| `headline-sm`      | EB Garamond    | 24px  | 500    | Card titles, nav links      |
| `body-lg`          | EB Garamond    | 20px  | 400    | Lead paragraphs             |
| `body-md`          | EB Garamond    | 18px  | 400    | Body text                   |
| `caption`          | EB Garamond    | 16px  | 400    | Metadata, secondary info    |
| `label-md`         | Inter          | 14px  | 500    | Buttons, labels, UI text    |

### Spacing Tokens

| Token            | Value    | Usage                                |
| ---------------- | -------- | ------------------------------------ |
| `unit`           | `8px`    | Base spacing unit                    |
| `gutter`         | `24px`   | Gap between columns/nav items        |
| `margin-mobile`  | `16px`   | Page margin on mobile                |
| `margin-desktop` | `64px`   | Page margin on desktop               |
| `container-max`  | `1200px` | Max content width                    |
| `reading-width`  | `720px`  | Optimal reading line length          |

---

## Page Sections (in DOM order)

Each section is a candidate for becoming its own **component or page** during a framework migration:

| #  | Section Name             | HTML Lines  | Background         | Purpose                                        |
| -- | ------------------------ | ----------- | ------------------- | ---------------------------------------------- |
| 1  | **Header/Nav**           | 124–145     | `surface`           | Sticky top nav, search, "Support" CTA          |
| 2  | **Hero**                 | 148–175     | `#244191` (blue)    | Main landing, portrait, "Enter Library" CTA    |
| 3  | **Curated Pathways**     | 177         | `surface`           | 4 category cards (Sutras, Tantras, Oral, Lineage) |
| 4  | **Drikung Kagyu Lineage**| 179–206     | `primary-container` | Lineage history, quote, "View Lineage Tree"    |
| 5  | **Recent Discoveries**   | 208–264     | `#FAB75F` (saffron) | 3 recent archive items                         |
| 6  | **Support/Offerings**    | 266–293     | `surface-container`  | Donation CTA with image                        |
| 7  | **Footer**               | 296–343     | `surface-container-high` | Links, copyright, social icons            |

### JavaScript Behavior (lines 344–373)

1. **Scroll shadow:** Adds `shadow-md` class to `<header>` when `scrollY > 20`
2. **Scroll-triggered fade-in:** Uses `IntersectionObserver` (threshold 0.1) to add `opacity-100` and remove `translate-y-10` on each `section > div` when it enters the viewport

---

## Navigation Links (current)

All navigation links currently point to `href="#"` (no routing):

| Link Text              | Location          | Future Target Page           |
| ---------------------- | ----------------- | ---------------------------- |
| Library                | Header nav        | `/library`                   |
| Pathways               | Header nav        | `/pathways`                  |
| Lineage                | Header nav        | `/lineage`                   |
| About                  | Header nav        | `/about`                     |
| Search                 | Header search     | `/search?q=...`              |
| Support (button)       | Header            | `/support` or `/donate`      |
| Enter Library (button) | Hero              | `/library`                   |
| Learn More (button)    | Hero              | `/about`                     |
| View All Categories    | Curated Pathways  | `/pathways`                  |
| EXPLORE (×4 cards)     | Curated Pathways  | `/pathways/sutras`, `/pathways/tantras`, etc. |
| View Lineage Tree      | Lineage section   | `/lineage`                   |
| View All New Additions | Recent Discoveries| `/library?filter=recent`     |
| Make an Offering       | Support section   | `/donate`                    |
| Footer links           | Footer            | Various internal/external    |
| Terms of Use           | Footer            | `/terms`                     |
| Privacy Policy         | Footer            | `/privacy`                   |

---

## Future: Routing & Framework Migration

### Why a Framework Is Needed

The current single-file HTML approach has limitations that will surface as the archive grows:

1. **No routing** — All links point to `#`. Multi-page navigation requires a router.
2. **No component reuse** — The header and footer are duplicated if you add more pages.
3. **CDN-only Tailwind** — Cannot tree-shake unused CSS or use `@apply` directives.
4. **No data layer** — Archive items (teachings, manuscripts, audio) are hardcoded HTML.
5. **No search** — The search input is cosmetic.

### Recommended Migration Path: Next.js (App Router)

For a content-heavy scholarly archive, **Next.js** is the recommended framework:

```bash
npx -y create-next-app@latest ./ --typescript --tailwind --eslint --app --src-dir
```

#### Proposed Route Structure

```
src/app/
├── layout.tsx              # Root layout (Header + Footer shared)
├── page.tsx                # Landing page (current index.html)
├── library/
│   ├── page.tsx            # Archive browser (grid of teachings)
│   └── [slug]/page.tsx     # Individual teaching reader
├── pathways/
│   ├── page.tsx            # All categories
│   └── [category]/page.tsx # Filtered view (sutras, tantras, etc.)
├── lineage/
│   └── page.tsx            # Lineage tree / history
├── about/
│   └── page.tsx            # About the archive
├── support/
│   └── page.tsx            # Donation / offerings
├── search/
│   └── page.tsx            # Search results
├── terms/
│   └── page.tsx            # Terms of use
└── privacy/
    └── page.tsx            # Privacy policy
```

#### Component Extraction Plan

Extract these reusable components from the current HTML:

```
src/components/
├── Header.tsx              # Lines 124–145 → sticky nav, search, CTA
├── Footer.tsx              # Lines 296–343 → links, copyright
├── HeroSection.tsx         # Lines 148–175 → hero with portrait
├── PathwayCard.tsx         # Single card from line 177 → reusable for all 4
├── LineageSection.tsx      # Lines 179–206 → burgundy lineage block
├── DiscoveryItem.tsx       # Single item (lines 221–233) → reusable list item
├── SupportSection.tsx      # Lines 266–293 → donation CTA
└── ui/
    ├── Button.tsx          # Primary/secondary/outline button variants
    ├── SectionHeading.tsx  # Section title + subtitle + "View All" link
    └── MetadataChip.tsx    # Tags for categorizing teachings
```

#### Tailwind Config Migration

Move from CDN to installed Tailwind:

```bash
npm install -D tailwindcss @tailwindcss/forms postcss autoprefixer
```

Then transfer the current inline config to `tailwind.config.ts`:

```typescript
// tailwind.config.ts
import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        'primary':                '#7c0f2e',
        'primary-container':      '#7c0f2e',
        'on-primary':             '#ffffff',
        'secondary':              '#3f5aab',
        'surface':                '#fbf9f4',
        'on-surface':             '#1b1c19',
        'on-surface-variant':     '#574143',
        // ... rest of current config
        // ADD these currently-inline colors:
        'hero-blue':              '#244191',
        'saffron':                '#FAB75F',
        'pathway-navy':           '#1A2744',
        'pathway-forest':         '#285E51',
      },
      fontFamily: {
        serif: ['EB Garamond', 'serif'],
        sans: ['Inter', 'sans-serif'],
      },
      // ... spacing, fontSize, borderRadius from current config
    },
  },
}
```

#### Data Layer (for dynamic content)

Archive items should be extracted from hardcoded HTML into a data source:

**Option A: Markdown/MDX files** (simplest, good for static content)
```
content/
├── teachings/
│   ├── five-fold-path-mahamudra.mdx
│   ├── commentary-37-practices.mdx
│   └── drikung-phowa.mdx
└── pathways/
    ├── sutras.mdx
    ├── tantras.mdx
    ├── oral-instructions.mdx
    └── lineage.mdx
```

**Option B: Headless CMS** (for non-technical editors)
- Sanity, Contentful, or Strapi for managing teachings, categories, and metadata

### Alternative: Vite + React (lighter weight)

If SSR/SEO is not a priority and the site remains mostly a single-page app:

```bash
npx -y create-vite@latest ./ --template react-ts
```

Use `react-router-dom` for client-side routing:

```bash
npm install react-router-dom
```

---

## Design Origin

This site was generated from a [Google Stitch](https://stitch.withgoogle.com) project:

- **Project:** Khenchen Konchog Gyaltsen Archive (ID: `5442178644354454007`)
- **Screen:** Archive Landing Page - Curated Pathways & Burgundy Lineage (ID: `906b67332a194019bbf6ff5f960cfa95`)

The design system is inspired by the principles of a **silent library and meditation hall**, using classic serif typography, warm ivory tones, and deep burgundy accents to evoke scholarly reverence.

---

## Scripts

| Command         | Description                              |
| --------------- | ---------------------------------------- |
| `npm run dev`   | Start dev server on `http://localhost:3000` |
| `npm run start` | Alias for `npm run dev`                  |

---

## License

© 2024 Khenchen Konchog Gyaltsen Rinpoche Archive. All rights reserved.
