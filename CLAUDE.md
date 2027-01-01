# Portfolio — Project Instructions (Astro 7 v2)

Static personal portfolio, interactive lab & long-form research journal published to GitHub Pages at `https://uichan-lee.github.io/`.
Built with **Astro 7 + MDX + React 19 Islands + strict TypeScript** and deployed via GitHub Actions (Node 24).

Ricky's global preferences in `~/.Codex/AGENTS.md` apply. This file covers repository-specific architecture and rules.

---

## Architecture & Commands

```bash
npm run dev      # local Astro dev server with HMR
npm run build    # astro check && astro build → dist/
npm run preview  # preview production dist/ locally
npm run verify   # post-build verification across all pages, 49 archive notes, links, math, SEO & JSON-LD
```

Always run `npm run build && npm run verify` and confirm zero errors/warnings before finishing structural, content, or styling changes.

- **Config (`astro.config.mjs`)**:
  - `site: 'https://uichan-lee.github.io'`
  - `trailingSlash: 'always'` — preserves exact URL parity across `/`, `/work/<slug>/`, `/writing/<slug>/`, `/archive/`, and all 49 `/p/<slug>/` archive routes.
  - `markdown.processor`: `unified({ remarkPlugins: [remarkMath, remarkObsidian], rehypePlugins: [[rehypeKatex, { strict: false }], rehypeObsidianCallouts] })` from `@astrojs/markdown-remark` (do **not** use the deprecated top-level `markdown.remarkPlugins` / `markdown.rehypePlugins` keys).
  - `shikiConfig`: dual light/dark themes (`github-light-default`, `github-dark-default`) with `defaultColor: false` so CSS theme tokens switch instantaneously.
  - English-only primary site (`lang="en"`), while preserving `lang="ko"` and conditional Pretendard font loading on Korean archive notes.
- **Content Layer (`src/content.config.ts`)**:
  - Uses Astro 7's `glob()` loader from `astro/loaders` and `z` from `astro/zod`.
  - `articles` (`src/content/articles/*.{md,mdx}`): curated long-form essays routed to `/writing/<slug>/` (also powers `/feed.xml`).
  - `archive` (`src/content/archive/*.{md,mdx}`): 49 topic-structured UC Berkeley course/study notes across 7 categories (including `Data & Society`) with structured `sources` course/chapter provenance ledgers, indexed at `/archive/` and routed at `/p/<slug>/` with WebP-optimized scoped attachments in `public/archive-attachments/<dir>/`.
- **Obsidian Build Pipeline (`src/plugins/`)**:
  - `remark-obsidian.ts` resolves scoped `![[attachment]]` embeds (auto-resolving `.png` → `.webp`, injecting intrinsic `width`/`height` for zero CLS, pipe dimensions, and non-image downloads), demotes archive body `<h1>` to `<h2>` (stripping duplicate leading titles), resolves heading wikilinks (`[[#heading]]`), `==mark==` highlights, and lowercase code-fence normalization.
  - `rehype-obsidian-callouts.ts` transforms `[!type]` / foldable `[!type-]` blockquotes into semantic `<aside>` / 0KB-JS `<details>` callouts.
  - Archive notes keep Obsidian line semantics: single newlines render as `<br>`, and a one-line `$$…$$` renders as display math. Remark plugin edits are not picked up by the content cache; delete `node_modules/.astro` before rebuilding.
- **Search indexes**: `/search-index.json` (command palette: headings + 2,500 characters per note) and `/archive-index.json` (full note text, loaded only when the archive search is used).
- **Routing & Transitions**:
  - Legacy slugs may contain Hangul — always normalize to NFC and use `encodeURIComponent` when constructing `/p/<slug>/` links (see `getArchiveNoteUrl` in `src/lib/archive.ts` and `redirectLegacyHash` in `BaseLayout.astro`).
  - Use `<ClientRouter />` from `astro:transitions` (not the removed `<ViewTransitions />`), and preserve the zero-FOUC theme sync on `astro:before-swap` / `astro:after-swap` in `src/layouts/BaseLayout.astro`.
- **Key Update Locations**:
  - Essays: `src/content/articles/*.mdx` (MDX kit in `src/components/mdx/`).
  - Projects & Interactive Labs: `src/data/projects.ts` and `src/components/lab/`.
  - Experience & Samsung Electronics DS slot: `src/data/experiences.ts` (`id: 'samsung-ds-2026'`) and `src/components/Hero.astro`.
  - Resume PDF: single-file replacement at `public/assets/UichanLee_Resume.pdf`.
  - Visual media & OG cards: `docs/visual-assets-spec.md`, `scripts/optimize-media.sh`, and `scripts/generate-og.mjs`.
  - Pre-v2 Vanilla snapshot: permanently preserved on git tag `legacy-vanilla-v1`.
- **Deployment**: `.github/workflows/deploy.yml` builds and verifies with Node 24 (`npm ci && npm run build && npm run verify`) and deploys `./dist` to GitHub Pages (`Source: GitHub Actions`). Never commit `dist/` or `.astro/`.

---

## Design & Editorial Principles

- **Aesthetic**: **Editorial Research + Interactive Lab** (Stripe Press / Distill.pub / Swiss grid discipline — warm paper `#F6F4EF` & deep ink `#141413` in light mode; obsidian `#111110` & warm stone `#ECE9E1` in dark mode; sharp 1px hairlines; zero generic SaaS rounded-shadow-card clutter).
- **1-Line Accent Token System**: All accent and chart colors derive from the active preset at the top of `src/styles/tokens.css` (Vermilion default, Forest Green, Deep Cobalt, Warm Amber). Never hardcode accent hex values inside components or SVG charts; reference `--color-accent*` and `--chart-*` tokens, and run `node scripts/generate-og.mjs` after changing the preset.
- **3-Tier Typography**: `Newsreader` (display/editorial serif), `Inter` + `Pretendard Variable` (body/UI sans, `word-break: keep-all` for Korean), and `JetBrains Mono` (indices, dates, metrics, tags, code).
- **Islands Architecture & Motion**: Hydrate React 19 components only where interactive (`client:visible` for lab charts); `CommandPalette.astro` and `HeroMediaFrame.astro` are vanilla TS/SVG so static prose and index shells ship **0KB React JS**. Scope `katex/dist/katex.min.css` to math-rendering pages only. Respect `prefers-reduced-motion` across all transitions and intervals.
- **Rule Sync**: Keep `AGENTS.md` and `CLAUDE.md` synchronized whenever updating repository instructions.
