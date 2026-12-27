# Uichan Lee — Portfolio & Research Journal

Personal portfolio, interactive lab, and technical journal: **<https://uichan-lee.github.io/>**

Built with **Astro 7 + MDX + React 19 Islands + strict TypeScript + KaTeX + dual-theme Shiki**, typeset in a Swiss editorial research grid (`Newsreader`, `Inter` / `Pretendard Variable`, `JetBrains Mono`), and deployed via **GitHub Actions (Node 24)** to GitHub Pages.

---

## Commands

```bash
npm run dev      # Start local Astro dev server with HMR (http://localhost:4321)
npm run build    # Run strict type/Astro diagnostics (astro check) + production build → dist/
npm run preview  # Serve production dist/ locally
npm run verify   # Run post-build QA across all pages, 49 archive notes, links, math, SEO & JSON-LD
```

Always run `npm run build && npm run verify` before pushing changes.

---

## Repository Layout

```text
astro.config.mjs              Astro 7 config (trailingSlash: 'always', unified() math + Obsidian pipeline, EN/KO i18n)
src/
  content.config.ts           Content Layer schemas (articles MDX collection + 49-note archive collection)
  content/
    articles/                 Curated long-form MDX essays (/writing/<slug>/ & /ko/writing/<slug>/)
    archive/                  49 topic-structured UC Berkeley course & study notes across 7 categories (/p/<slug>/)
  data/
    projects.ts               Typed project & case-study entries (/work/<slug>/ & /ko/work/<slug>/)
    experiences.ts            Work & education timeline entries (including Samsung Electronics DS slot)
  components/
    lab/                      React 19 Interactive Lab Islands (MarketBriefingLab, StaffingAmeLab, A2aFlowLab)
    mdx/                      MDX editorial kit (MarginNote, Callout, Figure, ShrinkageCalibrationLab)
    writing/                  Shared essay index, 3-column Tufte reading layout, cover, TOC & code copy
    archive/                  Searchable 49-note archive ledger (/archive/) & note detail layout with provenance (/p/<slug>/)
    CommandPalette.tsx        Global ⌘K / Ctrl+K command palette (client:idle, persisted across transitions)
  i18n/index.ts               Site metadata, EN/KO UI microcopy, and mirrored locale routing helpers
  layouts/BaseLayout.astro    Zero-FOUC Light/Dark theme engine, SEO/OG/hreflang/JSON-LD, <ClientRouter />
  pages/                      Thin EN (/) and KO (/ko/) route entrypoints + /feed.xml & /search-index.json
  plugins/                    Build-time remark/rehype Obsidian syntax transforms (embeds, callouts, wikilinks, ==mark==)
  styles/
    tokens.css                1-line accent swap presets + Light (#F6F4EF) / Dark (#111110) design tokens
    grid.css                  12-column Swiss layout & collapsed 1px hairline cell primitives
    global.css                3-tier typography, dual-theme Shiki, KaTeX overflow guards, reduced-motion rules
    obsidian.css              Archive callout, footnote, wikilink, and note prose styling
public/
  assets/                     Resume PDF, portrait, 1200×630 OG cards, Flow hero ambient loop, essay covers
  archive-attachments/        WebP-optimized scoped attachment assets referenced by the 49 archive notes
docs/
  visual-assets-spec.md       Art direction & Google Flow / Imagen prompt spec sheet
scripts/
  verify-archive.mjs          Verifies all 49 /p/<slug>/ notes, provenance ledgers, attachments, callouts, KaTeX & RSS
  verify-site.mjs             Full-site HTML link, #anchor, CSS token, SEO, hreflang, OG, JSON-LD & a11y audit
  optimize-media.sh           Converts Flow videos/images into web-ready WebM/MP4/WebP assets
  generate-og.mjs             Deterministically renders 1200×630 OG cards from active tokens.css accent
```

---

## Common Workflows & Update Points

### 1. Writing & Publishing a Long-Form Essay

Drop a new `.mdx` (or `.md`) file into `src/content/articles/<slug>.mdx`. It automatically publishes to `/writing/<slug>/` (and `/ko/writing/<slug>/`), updates the homepage `Writing` section and `/writing/` index, adds an RSS item to `/feed.xml`, and indexes full text for `⌘K`.

```mdx
---
title: "Your Essay Title"
subtitle: "Optional deck / italic subtitle shown beneath the headline."
summary: "1–2 sentence abstract used in cards, RSS, meta description, and JSON-LD."
publishedAt: 2027-01-15
# updatedAt: 2027-02-01
category: "Statistical Modeling"
tags:
  - "Causal Inference"
  - "Econometrics"
# cover: "/assets/cover-your-essay.webp"   # Optional 1600×900 WebP (falls back to architectural SVG plate)
# coverAlt: "Accessible description of the cover photograph"
# coverCaption: "Optional caption displayed beneath the cover frame."
featured: false
draft: false                               # Set true to hide from production builds & feeds
lang: "en"                                 # "en" or "ko"
---

import MarginNote from '@/components/mdx/MarginNote.astro';
import Callout from '@/components/mdx/Callout.astro';
import Figure from '@/components/mdx/Figure.astro';

 Main prose supports inline math ($\hat{\theta}$), display KaTeX (`$$ ... $$`),
 dual-theme Shiki code blocks with copy buttons, and Tufte margin notes.<MarginNote n={1} label="Context">Renders in the right margin rail on desktop (≥ 1200px) and inline on mobile.</MarginNote>

<Callout type="insight" title="Key Takeaway">
  Structured editorial callout block (`note`, `insight`, or `warning`).
</Callout>
```

- **Optimizing a custom cover image (`1600×900` WebP)**:
  ```bash
  ./scripts/optimize-media.sh cover ~/Downloads/raw-cover.png cover-your-essay.webp
  ```
- **Replacing or hiding the initial showcase essay**: Edit `src/content/articles/calibrating-regime-signals.mdx` and set `draft: true` (or delete the file once your first new essay is added).

### 2. 1-Line Accent Color Swap

Open `src/styles/tokens.css` (lines 7–12) and uncomment **one** preset line:

- **Vermilion / Burnt Terracotta** *(default)* — `#B83A20` (light) / `#E56E53` (dark)
- **Forest Green** — `#1B5E41` (light) / `#56B88E` (dark)
- **Deep Cobalt** — `#1D49B8` (light) / `#6F98FA` (dark)
- **Warm Amber** — `#9A4406` (light) / `#E89B3C` (dark)

Every surface wash, hairline hover border, focus ring, selection highlight, and React Island SVG chart (`--chart-1`, `--chart-2`) updates automatically. To regenerate the matching `1200×630` Open Graph card (`public/assets/og-image.jpg` & `.png`):

```bash
node scripts/generate-og.mjs
```

### 3. Updating Samsung Electronics DS Internship, Resume PDF & Projects

- **Samsung Electronics DS Division internship**:
  1. Edit `src/data/experiences.ts` (`id: 'samsung-ds-2026'`): remove `placeholder: true` and replace `bullets: ['Details to be updated.']` with your finalized engineering accomplishments.
  2. Optionally update the status cell label/subtitle (`heroStatusIncoming`) in `src/components/Hero.astro` and `src/i18n/index.ts`.
- **Resume PDF**: Replace `public/assets/UichanLee_Resume.pdf` in place keeping the exact filename. Header, Hero, Footer, `404`, and `⌘K` links all point to `/assets/UichanLee_Resume.pdf`.
- **Projects & Case Studies**: Edit `src/data/projects.ts` (`PROJECTS`). Flagship entries with a `labId` render interactive React 19 sandboxes from `src/components/lab/`.
- **Hero Video / Portrait Refresh**: See `docs/visual-assets-spec.md` for Google Flow prompts, portrait color-grading guidelines, and `./scripts/optimize-media.sh hero <file.mp4>`.

---

## Deployment & Legacy URL Preservation

- **GitHub Pages Deployment**: `.github/workflows/deploy.yml` runs on pushes to `main` (Node 24: `npm ci && npm run build`) and deploys `./dist` via `actions/deploy-pages@v4`. Ensure **Repository Settings → Pages → Build and deployment → Source** is set to **`GitHub Actions`**.
- **Archive Routes**: All 49 topic-structured course/study note URLs live at `/p/<slug>/` (including percent-encoded Hangul slugs and client-side `/#p/<slug>` hash redirects). The pre-v2 Vanilla snapshot is permanently archived on git tag `legacy-vanilla-v1`.
