# Portfolio v2 Rebuild — Single Source of Truth (`rebuild/astro-v2`)

> **For every new agent session:** Read this file together with `AGENTS.md` before doing anything. It lets every Phase run in a fresh chat session with zero context loss.

---

## 1. Branch & Safety State

| Ref | Commit | Status |
|---|---|---|
| `main` / `origin/main` | `d1156af` | **Live site — DO NOT touch or push during Phases 0–5** |
| `legacy/vanilla-v1` (tag: `legacy-vanilla-v1`) | `b3d3898` | Complete snapshot of Vanilla v1 + all Fall 2026 notes (77 Markdown files) |
| `rebuild/astro-v2` | *(active)* | Active rebuild branch (Astro 7 + MDX + React 19 Islands) |

- Switch **GitHub Repo → Settings → Pages → Source → `GitHub Actions`** only during Phase 6 merge to `main`.

---

## 2. Locked-In Design & Content Decisions

- **Aesthetic direction**: **Editorial Research + Interactive Lab** hybrid (Stripe Press / Distill.pub / Swiss grid discipline — **no** generic AI SaaS/slate-blue/rounded-shadow-card template feel).
- **Theme & color tokens (`src/styles/tokens.css`, created in Phase 1)**:
  - Light (default): Warm editorial paper (`#F6F4EF`), deep ink (`#141413`), 1px hairline grid dividers.
  - Dark: Obsidian charcoal (`#111110`), warm stone text.
  - Signature accent (1-line swappable!): **Vermilion / Burnt Terracotta** default, with commented presets for **Forest Green**, **Deep Cobalt**, and **Warm Amber** at the top of `tokens.css` so swapping one line updates light/dark/charts/accents site-wide.
- **3-tier typography**:
  - Display / editorial serif: `Newsreader`
  - Body sans: `Inter` + `Pretendard` (Korean)
  - Data / dates / tags / code mono: `JetBrains Mono`
- **Target audience**: Big tech, quant, AI recruiters, and researchers (EN primary `/`, KO microcopy/mirror `/ko/` via **shared Astro components**, zero duplicate HTML files).
- **Long-form `Writing` section** (replaces frequent note dumps on home):
  - Curated magazine-style section on home (no search bar, filter pills, or "Show more" clutter).
  - Dedicated `/writing/` index and `/writing/<slug>/` essay layout with cover slot, desktop Tufte-style margin notes, responsive TOC, reading progress, Shiki dual-theme code blocks, KaTeX math, and MDX interactive components.
  - **Initial content**: Keep empty except **1 showcase sample `.mdx` article** exercising every editorial feature (Ricky will replace/expand after the site is complete).
- **Legacy 77 notes (`posts/` + `_legacy_data/writings.js` + `_legacy_data/title-overrides.json`)**:
  - Migrated to `src/content/archive/` in Phase 4.
  - Listed under `/archive/` (with search & category filters).
  - Preserve all 77 legacy URLs at **`/p/<slug>/`** (including Hangul slugs, percent-encoded).
  - Quiet `Archive — 77 notes →` link below the `Writing` section on home.
- **Projects & Experiences (`_legacy_data/projects.js`, `_legacy_data/experiences.js`)**:
  - Migrated to typed `src/data/` modules in Phase 2.
  - Samsung Electronics DS Division internship bullet stays as a clean placeholder (Ricky will fill in after completion).
  - Resume PDF stays at `public/assets/UichanLee_Resume.pdf` (single file swap later).
- **Google Flow / Imagen strategy**:
  - Restrained, art-directed accents only (no neon brains / glowing orbs / heavy full-bleed autoplay).
  - 1 subtle 4–6s seamless hero ambient loop (with static poster + `prefers-reduced-motion` fallback), art-directed sample article cover, refreshed OG image (`1200×630`), and editorial portrait tone guidance for `profile.png`.

---

## 3. Phase Roadmap, Status & Recommended Models

| Phase | Status | Commit | Scope & Deliverables | Recommended Model & Thinking |
|---|---|---|---|---|
| **Phase 0** | `[x]` Done | `fd665b3` | Backup snapshot (`legacy-vanilla-v1`), `rebuild/astro-v2` branch, legacy cleanup, static asset relocation (`public/`, `_legacy_data/`), Astro 7 + MDX + React 19 + KaTeX + `unified()` + `<ClientRouter />` scaffold, Node 24 GitHub Pages workflow (`.github/workflows/deploy.yml`). | **Gemini Helium** (`High`) |
| **Phase 1** | `[x]` Done | `e234a04` | Design system & core architecture: `src/styles/tokens.css` (1-line accent swap presets: Vermilion default / Forest Green / Deep Cobalt / Warm Amber), Light/Dark theme engine, 3-tier typography (`Newsreader` + `Inter`/`Pretendard` + `JetBrains Mono`), 1px Swiss grid utilities, shared header/footer, EN (`/`) & KO (`/ko/`) i18n helper, upgraded `BaseLayout.astro`, `404.astro`, style/token sanity preview. | **Gemini Carbon** (`High`) *(alt: Gemini Neon `Extra`)* |
| **Phase 2** | `[x]` Done | `ee8c73e` | Homepage & Interactive Lab: Editorial Hero (serif manifesto + status meta + right Flow video frame with poster/reduced-motion fallback + portrait), typed `src/data/projects.ts` & `src/data/experiences.ts`, **3 interactive React Island visualizations** (Market Briefing z-score signal, Data Discovery × Ten Strands +59.5pp AME, A2A/LangGraph live flow), case study pages (`/work/<slug>/`), editorial timeline (Samsung DS placeholder kept clean). | **Gemini Neon** (`High` ~ `Extra`) |
| **Phase 3** | `[x]` Done | `5f6d4b4` | Long-form `Writing` & sample article: curated `Writing` section on home (EN/KO), `/writing/` index, `/writing/<slug>/` essay template (wide header, cover slot, desktop Tufte margin notes, responsive TOC, reading progress, Shiki copy button, KaTeX), **1 showcase `.mdx` sample article** using math + code + margin notes + embedded interactive chart. | **Gemini Neon** (`High`) |
| **Phase 4** | `[x]` Done | `3910233` | 77-note Archive migration & `⌘K` palette: automated script converting `posts/` + `_legacy_data/writings.js` + `_legacy_data/title-overrides.json` into `src/content/archive/` + `public/archive-attachments/` (remove `_legacy_data/` & `posts/` after verified), build-time remark/rehype plugin for Obsidian syntax (`![[embed]]`, `[!callout]`, `==mark==`, `[^footnote]`, wikilinks, `$math$`), `/archive/` page (search + category filter), `/p/<slug>/` legacy URL compatibility, RSS (`/feed.xml`), global **`⌘K` command palette** (projects, articles, 77 notes, theme, language). | **Parser/plugins:** Gemini Neon (`High`)<br>**Bulk migration & `⌘K`:** Gemini Helium (`High`) |
| **Phase 5** | `[x]` Done | `dfdfb9d` | Google Flow / Imagen visual asset integration: generate cohesive prompt & spec sheet (4–6s seamless hero loop, sample article cover, new OG card, profile portrait tone guide), optimize/compress generated media (WebM/MP4/WebP) into `public/assets/`, wire into Hero / Article / OG tags. | **Art direction/prompts:** Gemini Neon (`Medium`)<br>**Encoding/wiring:** Gemini Helium (`Medium`) |
| **Phase 6** | `[ ]` Next | — | Final QA, audit & docs: desktop/mobile × light/dark × EN/KO visual browser verification, automated broken-image/link/math check across all 77 `/p/<slug>/` pages, perf/a11y/SEO/JSON-LD audit, finalize `AGENTS.md`, `CLAUDE.md`, `README.md` (how to write an essay, 1-line accent swap, resume/Samsung DS update points), remove `REBUILD.md`, merge instructions for `main` + GitHub Pages Source switch. | **Final audit:** Gemini Carbon (`Medium` ~ `High`)<br>**Docs/polish:** Gemini Helium (`High`) |

---

## 4. Phase Execution & Handoff Log

### Phase 0 (`fd665b3`) — Completed 2026-12-26
- Created `legacy/vanilla-v1` (`b3d3898`) and annotated tag `legacy-vanilla-v1` preserving all 77 Markdown notes (including Fall 2026 `DATA 144`, `DATA C101`).
- Verified `main` and `origin/main` remain untouched at `d1156af`.
- Installed Astro `7.5.3`, `@astrojs/markdown-remark`, `@astrojs/mdx`, `@astrojs/react`, `@astrojs/sitemap`, `@astrojs/rss`, `react@19`, `remark-math`, `rehype-katex`, `katex`.
- Configured `astro.config.mjs` with `processor: unified({ remarkPlugins: [remarkMath], rehypePlugins: [rehypeKatex] })` (zero deprecation warnings), `trailingSlash: 'always'`, Shiki dual themes (`defaultColor: false`), and EN/KO i18n (`prefixDefaultLocale: false`).
- Verified `npm run build` (`0 errors, 0 warnings, 0 hints`, 350ms) and dev server HTTP 200 on `/` and `/ko/`.
- **Important note for Phase 1**: `src/content/articles` and `src/content/archive` currently contain `.gitkeep` only, so Astro emits harmless `[WARN] [glob-loader] No files found` notices until Phases 3 & 4 populate them.

### Phase 1 (`e234a04`) — Completed 2026-12-26
- Created `src/styles/tokens.css` with a true **1-line accent swap** at lines 1–12 (Vermilion default `#B83A20`/`#E56E53`, Forest Green, Deep Cobalt, Warm Amber — all WCAG AA+ verified across `#F6F4EF`/`#EDEAE2` light and `#111110`/`#191917` dark surfaces) plus auto-paired `--chart-1`/`--chart-2` Lab tokens.
- Created `src/styles/grid.css` (12-column Swiss grid, desktop `.swiss-rails`, `.section-band`, collapsed 1px `.hairline-cells`, `min-width: 0` grid guards) and `src/styles/global.css` (3-tier typography `Newsreader` + `Inter`/`Pretendard Variable` + `JetBrains Mono`, Korean `keep-all`, Shiki `defaultColor: false` dual-theme CSS, KaTeX overflow safety, `prefers-reduced-motion`).
- Created `src/i18n/index.ts` (EN/KO UI microcopy, `SITE_META`, trailing-slash `localePath`, mirror-aware `getAlternateLocaleUrl`), shared `Header.astro` (mobile drawer, theme toggle, locale switch, 0KB React), and `Footer.astro`.
- Upgraded `BaseLayout.astro` (zero-FOUC theme engine synced on `astro:before-swap` & `astro:after-swap`, dynamic `<meta name="theme-color">`, `window.__toggleTheme`/`themechange` event, legacy `/#p/<slug>` redirect, SEO/OG/hreflang/JSON-LD, ClientRouter-aware GoatCounter) and restyled `404.astro`.
- Added shared `HomePage.astro` + `DesignSystemPreview.astro` rendered on both `/` and `/ko/` (0 duplicate HTML templates).
- Verified `npm run build` (`0 errors, 0 warnings, 0 hints`, 393ms), 0KB React client bundle on static shell, HTTP 200 on `/`, `/ko/`, `/404.html`, `/assets/UichanLee_Resume.pdf`, `/assets/profile.png`, and Chrome CDP checks (390px mobile `scrollWidth === 390`, theme toggle + `<ClientRouter />` `/ko/` persistence, live Forest Green `#56b88e` preset switch).
- **Important notes for Phase 2**: Replace `<DesignSystemPreview lang={lang} />` inside `src/components/HomePage.astro` with the real Hero, Interactive Lab, Writing preview slot, and Experience Timeline (and delete `DesignSystemPreview.astro` + the `[data-accent-preview]` rules in `tokens.css` once no longer needed). React Island charts can read `--chart-1`, `--chart-1-fill`, `--chart-2`, `--chart-2-fill`, and `--chart-grid` directly via CSS custom properties so the 1-line accent swap re-skins all charts automatically.

### Phase 2 (`ee8c73e`) — Completed 2026-12-26
- Removed temporary Phase 1 `DesignSystemPreview.astro` and `[data-accent-preview]` rules from `src/styles/tokens.css`, keeping the 1-line accent swap presets intact.
- Migrated `_legacy_data/projects.js` and `_legacy_data/experiences.js` into typed `src/data/projects.ts` (5 projects + structured case study specs, KaTeX equations, Shiki snippets) and `src/data/experiences.ts` (6 entries, Samsung Electronics DS Division kept as a clean upcoming placeholder `"Details to be updated."`).
- Built **3 CSS-token-driven React 19 Interactive Lab Islands** (`client:visible`, 7.7–10KB each) sharing `src/components/lab/lab.css` and `ProjectLabRenderer.astro`:
  - `MarketBriefingLab.tsx`: 4 regime presets, normalized factor weight sliders, bounded LLM news sentiment slider, 20-session SVG composite z-score vs KODEX 200 curve, attribution bars (`719 automated tests`).
  - `StaffingAmeLab.tsx`: empirical `+59.5pp AME` (`n = 938` CA districts) logistic counterfactual explorer with coordinator toggle, district covariate slider, and 4 selectable district domains.
  - `A2aFlowLab.tsx`: 5-step interactive `Google ADK ↔ Agent Card ↔ LangGraph` protocol topology with `prefers-reduced-motion`-safe auto-step and live JSON-RPC 2.0 wire payload inspector.
- Built shared homepage components (`Hero.astro`, Phase 5-ready `HeroMediaFrame.astro` with `<video>` + reduced-motion fallback & theme-reactive architectural SVG poster, `WorkSection.astro`, `WritingPreviewSlot.astro`, `ExperienceSection.astro` with 0KB-React filter) rendered on `/` and `/ko/`.
- Built mirrored case study pages at `/work/<slug>/` and `/ko/work/<slug>/` via a single shared `WorkDetailPage.astro` (and extended `src/i18n/index.ts` `isMirroredPath` / `getAlternateLocaleUrl` for `/work/`).
- Verified `npm run build` (`0 errors, 0 warnings, 0 hints`, 25 files, 13 static pages in 539ms), HTTP 200 on all 15 routes/assets, 0 React islands on static routes, and headless Chrome CDP checks across Desktop (`1440px`) & Mobile (`390px`), Light & Dark themes, all 3 Lab interactions, Experience filter, and `<ClientRouter />` dark-theme + locale mirroring persistence.
- **Important notes for Phase 3**: Replace `<WritingPreviewSlot lang={lang} />` inside `src/components/HomePage.astro` (and delete `WritingPreviewSlot.astro`) with the real curated `Writing` section; extend `isMirroredPath` in `src/i18n/index.ts` if `/writing/` is mirrored under `/ko/writing/`; existing Lab React components in `src/components/lab/` can also be imported directly inside `.mdx` essays if desired. Note for Phase 5: wire the generated Flow video into `<HeroMediaFrame lang={lang} videoWebm="..." videoMp4="..." posterSrc="..." />` inside `src/components/Hero.astro`.

### Phase 3 (`5f6d4b4`) — Completed 2026-12-26
- Extended `src/content.config.ts` (`articles` schema: optional `tags`, `coverCaption`, `readingTimeMinutes`, `featured`) and created `src/lib/articles.ts` (publish filtering, UTC-safe EN/KO date formatting, reading time estimator, slug helper).
- Extended `src/i18n/index.ts` (`isMirroredPath` for `/writing/` & `/writing/<slug>/` + Phase 3 EN/KO chrome microcopy) and `src/layouts/BaseLayout.astro` (`article:published_time`, `article:modified_time`, `TechArticle` JSON-LD).
- Replaced `WritingPreviewSlot.astro` on home (`/` and `/ko/`) with curated `src/components/WritingSection.astro` (magazine lead essay plate, automatic scaling list for future essays, zero search/filter/show-more clutter, and quiet `Archive — 77 notes` status bar ready to flip into an active `/archive/` link in Phase 4).
- Built shared writing templates & reading components in `src/components/writing/`:
  - `WritingIndexPage.astro` (mirrored at `/writing/` and `/ko/writing/`, 0KB React JS).
  - `ArticleDetailPage.astro` (mirrored at `/writing/<slug>/` and `/ko/writing/<slug>/`, 3-column desktop reading grid with sticky left TOC rail, `65ch` prose, right Tufte margin gutter, GPU-composited reading progress bar).
  - `ArticleCover.astro` (theme-reactive architectural SVG cover fallback; accepts a 1-line `cover` image path swap in Phase 5).
  - `ArticleToc.astro` (`IntersectionObserver` scroll-spy desktop rail + mobile `<details>` accordion) and `CodeBlockEnhancer.astro` (Shiki language header bar + clipboard copy button with fallback).
- Built reusable MDX editorial kit in `src/components/mdx/`: `MarginNote.astro` (desktop Tufte right-rail float with zero-overlap `clear: right`, mobile left-ruled inline marginalia), `Callout.astro`, `Figure.astro` (supports `wide` desktop span), and `ShrinkageCalibrationLab.tsx` (CSS-token-driven React 19 interactive figure, `client:visible`, 8.2KB).
- Authored 1 showcase sample MDX essay at `src/content/articles/calibrating-regime-signals.mdx` exercising KaTeX derivations, 2 Shiki code blocks, 4 Tufte margin notes, comparison table, callouts, and the embedded interactive lab figure; removed `src/content/articles/.gitkeep` and `WritingPreviewSlot.astro`.
- Verified `npm run build` (`0 errors, 0 warnings, 0 hints`, 39 files, 17 static pages in 682ms) and Chrome CDP checks across Desktop (`1440px`, `1200px`) & Mobile (`390px`), Light & Dark themes, EN & KO `<ClientRouter />` transitions, sticky TOC scroll-spy, reading progress (`0` → `1`), Shiki copy button, Tufte right-gutter alignment (`0` overlaps, `0` horizontal overflow), and live `ShrinkageCalibrationLab` interaction (`MSE 0.023 → 0.095`).
- **Important notes for Phase 4 & 5**:
  - **Phase 4**: Convert the `.archive-quiet` bar in `src/components/WritingSection.astro` and `.archive-banner` in `src/components/writing/WritingIndexPage.astro` into live `<a href="/archive/">` links once `/archive/` is created; `CodeBlockEnhancer.astro` can also be reused on `/p/<slug>/` archive note pages.
  - **Phase 5**: Add `cover: '/assets/<cover-file>.webp'` in `src/content/articles/calibrating-regime-signals.mdx` frontmatter to swap the SVG fallback plate for the art-directed Imagen cover image in one line.

### Phase 4 (`3910233`) — Completed 2026-12-26
- Extended `src/content.config.ts` (`archive` schema: strict 6-category enum, `attachmentDir`, `sourceCourse`, `lang`) and wired zero-dependency build-time Obsidian plugins in `astro.config.mjs`:
  - `src/plugins/remark-obsidian.ts`: scoped attachment embeds (`![[...]]`, sized pipes including `|600|479x306`, vault-path basename resolution, downloadable non-image attachments like `elections.csv`), Unicode-safe heading wikilinks (`[[#heading]]`), `==mark==` highlights, and lowercase fence language normalization (zero Shiki fallback warnings).
  - `src/plugins/rehype-obsidian-callouts.ts`: bottom-up callout transform across all 14 corpus callout types (`<aside>` and native 0KB-JS `<details>` for foldable `[!note-]` / `[!important-]`), preserving inline `<code>` and KaTeX inside callout titles.
  - Enabled `[rehypeKatex, { strict: false }]` for zero KaTeX warnings across 1,639 rendered math expressions.
- Built and ran `scripts/migrate-archive.mjs`: migrated all **77 notes** to `src/content/archive/` (ASCII-safe `others-semiconductor-industry.md` routing via NFC `legacySlug: "others-반도체-산업-동향의-이해"`) and copied **1,038 referenced attachments** (181 orphans skipped) into collision-free `public/archive-attachments/<dir-slug>/`. Normalized multiline `$$\begin{align}` / `\end{align}$$`, expanded 102 standalone `$$...$$` display blocks, escaped unambiguous currency `$` tokens, replaced `^✝` with `^\dagger`, lowercased `SQL`/`Python` fences, stripped empty frontmatter, and prevented `> ---` setext heading collisions inside callouts (`3` caught & fixed via verifier).
- Built `src/lib/archive.ts`, `src/styles/obsidian.css`, `src/pages/search-index.json.ts` (83 entries, 202.1 KB), `src/pages/feed.xml.ts` (78 RSS items with percent-encoded Hangul URLs), mirrored `ArchiveIndexPage.astro` (`/archive/` & `/ko/archive/` with 0KB-React instant category filter, URL query sync, and lazy full-text body search snippets), and `ArchiveNotePage.astro` (`/p/<slug>/` for all 77 legacy URLs with sticky `minDepth={1}` TOC, reading progress, prev/next pager, and `CodeBlockEnhancer`).
- Built `src/components/CommandPalette.tsx` + `.css` (React 19 Island, `client:idle transition:persist="cmdk"`) with `⌘K`/`Ctrl+K` shortcut, header trigger button, lazy `/search-index.json` loading, ranked search across projects/essays/77 notes, theme toggle, EN↔KO locale mirror switch, and `ClientRouter` navigation.
- Activated `/archive/` links in `WritingSection.astro`, `WritingIndexPage.astro`, and `Footer.astro` (added `Archive (77)` + `RSS Feed`), added RSS `<link>` in `BaseLayout.astro`, extended `isMirroredPath` for `/archive/`, and removed `_legacy_data/`, `posts/`, and `src/content/archive/.gitkeep` (plus updated `tsconfig.json` `exclude`).
- Verified `npm run build` (`0 errors, 0 warnings, 0 hints`, 52 files, 96 pages in 1.44s), `node scripts/verify-archive.mjs` (`77` pages, `1,038` images, `1` file embed, `228` callouts, `1,639` KaTeX nodes, `0` errors), HTTP 200 across all checked routes, and Headless Chrome CDP checks (desktop `1440px` & mobile `390px`, light & dark themes, `CmdK` search + theme toggle, `/archive/` category filter + full-text body search, all `20/20` Note 1.22 images loaded, foldable `<details>` callout toggle, Korean wikilink/footnotes, legacy `/#p/cs-61b-week-1` redirect, `0` console/runtime errors).
- **Important note for Phase 5**: All 77 notes and legacy assets are fully migrated; focus strictly on generating/optimizing visual media into `public/assets/` and wiring the Hero `<video>`/`poster`, showcase essay `cover` frontmatter, and refreshed OG image (`1200×630`).

### Phase 5 (`dfdfb9d`) — Completed 2026-12-26
- Authored cohesive art-direction & Google Flow prompt spec sheet at `docs/visual-assets-spec.md` (pure architectural photography/cinema direction — zero fake AI diagrams — plus `profile.png` editorial tone guide).
- Built reusable media tooling:
  - `scripts/optimize-media.sh`: converts Google Flow `.mp4` exports into seamless 8s forward+reverse (boomerang) `960×576` (5:3) muted `hero-ambient.webm` (`414 KB`, VP9) + `hero-ambient.mp4` (`271 KB`, H.264 `+faststart`) + `hero-ambient-poster.webp` (`46 KB`), and converts essay cover stills into `1600×900` (16:9) WebP (`cover-calibrating-regime-signals.webp`, `137 KB`), with automatic `imageio-ffmpeg` fallback via `uv`.
  - `scripts/generate-og.mjs`: deterministic Headless Chrome renderer reading the active accent preset from `src/styles/tokens.css` to generate `1200×630` Swiss-grid editorial OG cards (`public/assets/og-image.jpg` `67 KB`, `public/assets/og-image.png` `83 KB`).
- Wired all Phase 5 visual assets into `Hero.astro`, `HeroMediaFrame.astro` (explicit `960×576` dimensions, dark-mode luminance balance, `prefers-reduced-motion` pause), `ArticleCover.astro` (`1600×900` dimensions, dark-mode balance), `src/content/articles/calibrating-regime-signals.mdx` (`cover`, `coverAlt`, `coverCaption`, automatically updating essay `og:image`), and `src/i18n/index.ts` (EN/KO hero figure notes).
- Verified `npm run build` (`0 errors, 0 warnings, 0 hints`, 53 files, 96 pages in 2.18s) and Headless Chrome CDP checks: Hero `<video>` (`readyState === 4`, `960×576`), Play/Pause toggle (`aria-pressed="true"`), `prefers-reduced-motion: reduce` auto-pause (`PLAY`), mobile `/ko/` (`0` horizontal overflow), essay cover (`1600×900`, `complete === true`), OG meta tags (`og-image.jpg` on home, `cover-calibrating-regime-signals.webp` on essay), and `0` console errors.
- **Important note for Phase 6**: All content, interactive labs, 77 archive notes, and Google Flow / v2 visual assets are complete on `rebuild/astro-v2`; run full-site QA/a11y/SEO/link/math audit, finalize `README.md`/`AGENTS.md`/`CLAUDE.md`, remove `REBUILD.md`, and prepare merge + GitHub Pages Source switch instructions for `main`.

---

## 5. Mandatory New-Session Handoff Protocol

Every agent session working on a Phase MUST follow this loop:

1. **On session start**: Read `AGENTS.md` and `REBUILD.md`, verify `git branch --show-current` is `rebuild/astro-v2`, and inspect `git status` / latest commit.
2. **During execution**: Stay scoped to the requested Phase. Match all locked decisions in Section 2. Verify with `npm run build` (`astro check && astro build`) and visual/HTTP checks as appropriate.
3. **Before finishing**:
   - Update Section 3 (mark finished phase `[x] Done`, set commit hash, mark next phase `[ ] Next`).
   - Append a concise entry to Section 4 (what changed, verification results, any gotchas for the next session).
   - Commit cleanly on `rebuild/astro-v2` (do **not** push to `main`).
4. **End your final user message with this exact handoff block** (in Korean, matching the user's language):

```markdown
---
### 다음 세션 안내 (Phase N+1)
- **새 세션 생성**: 새 채팅을 열어 진행하는 것을 권장합니다.
- **권장 모델 & Thinking Level**: **Gemini <Model> (`<Level>`)** — <short reason from Section 3>
- **바로 복사해 붙일 첫 메시지**:
  `/plan Phase N+1 진행해` *(또는 바로 실행 시: `Phase N+1 진행해.`)*
```
