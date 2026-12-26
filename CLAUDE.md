# Portfolio — Project Instructions (Astro 7 v2)

Static personal portfolio, interactive lab & long-form research journal published to GitHub Pages at `https://uichan-lee.github.io/`.
Built with **Astro 7 + MDX + React 19 Islands + strict TypeScript** and deployed via GitHub Actions (Node 24).

Ricky's global preferences in `~/.claude/CLAUDE.md` apply. This file covers repository-specific architecture and rules.

---

## Architecture & Commands

```bash
npm run dev      # local Astro dev server with HMR
npm run build    # astro check && astro build → dist/
npm run preview  # preview production dist/ locally
npm run verify   # post-build verification across all pages, 77 archive notes, links, math, SEO & JSON-LD
```

Always run `npm run build && npm run verify` and confirm zero errors/warnings before finishing structural, content, or styling changes.

- **Config (`astro.config.mjs`)**:
  - `site: 'https://uichan-lee.github.io'`
  - `trailingSlash: 'always'` — preserves exact URL parity across `/`, `/ko/`, `/work/<slug>/`, `/writing/<slug>/`, `/archive/`, and all 77 legacy `/p/<slug>/` routes.
  - `markdown.processor`: `unified({ remarkPlugins: [remarkMath, remarkObsidian], rehypePlugins: [[rehypeKatex, { strict: false }], rehypeObsidianCallouts] })` from `@astrojs/markdown-remark` (do **not** use the deprecated top-level `markdown.remarkPlugins` / `markdown.rehypePlugins` keys).
  - `shikiConfig`: dual light/dark themes (`github-light-default`, `github-dark-default`) with `defaultColor: false` so CSS theme tokens switch instantaneously.
  - `i18n`: `defaultLocale: 'en'`, `locales: ['en', 'ko']`, `routing.prefixDefaultLocale: false`.
- **Content Layer (`src/content.config.ts`)**:
  - Uses Astro 7's `glob()` loader from `astro/loaders` and `z` from `astro/zod`.
  - `articles` (`src/content/articles/*.{md,mdx}`): curated long-form essays routed to `/writing/<slug>/` and `/ko/writing/<slug>/`.
  - `archive` (`src/content/archive/*.{md,mdx}`): 77 UC Berkeley course/topic notes indexed at `/archive/` (and `/ko/archive/`) with preserved legacy URLs at `/p/<slug>/` and scoped attachments in `public/archive-attachments/<dir>/`.
- **Obsidian Build Pipeline (`src/plugins/`)**:
  - `remark-obsidian.ts` resolves scoped `![[attachment]]` embeds (including pipe dimensions and non-image downloads), heading wikilinks (`[[#heading]]`), `==mark==` highlights, and lowercase code-fence normalization.
  - `rehype-obsidian-callouts.ts` transforms `[!type]` / foldable `[!type-]` blockquotes into semantic `<aside>` / 0KB-JS `<details>` callouts.
- **Routing, i18n & Transitions**:
  - Share layouts and components between EN (`/`) and KO (`/ko/`) — **never** duplicate full HTML templates. Keep route files in `src/pages/` and `src/pages/ko/` as thin wrappers around shared components.
  - Only routes registered in `isMirroredPath` (`src/i18n/index.ts`) emit EN/KO `hreflang` alternates; non-mirrored routes (`/p/<slug>/`, `404.astro`) fall back cleanly to `/` or `/ko/` in the language switcher.
  - Legacy slugs may contain Hangul — always normalize to NFC and use `encodeURIComponent` when constructing `/p/<slug>/` links (see `getArchiveNoteUrl` in `src/lib/archive.ts`).
  - Use `<ClientRouter />` from `astro:transitions` (not the removed `<ViewTransitions />`), and preserve the zero-FOUC theme sync on `astro:before-swap` / `astro:after-swap` in `src/layouts/BaseLayout.astro`.
- **Key Update Locations**:
  - Essays: `src/content/articles/*.mdx` (MDX kit in `src/components/mdx/`).
  - Projects & Interactive Labs: `src/data/projects.ts` and `src/components/lab/`.
  - Experience & Samsung Electronics DS slot: `src/data/experiences.ts` (`id: 'samsung-ds-2026'`) and `src/components/Hero.astro`.
  - Resume PDF: single-file replacement at `public/assets/UichanLee_Resume.pdf`.
  - Visual media & OG cards: `docs/visual-assets-spec.md`, `scripts/optimize-media.sh`, and `scripts/generate-og.mjs`.
  - Pre-v2 Vanilla snapshot: permanently preserved on git tag `legacy-vanilla-v1`.
- **Deployment**: `.github/workflows/deploy.yml` builds with Node 24 (`npm ci && npm run build`) and deploys `./dist` to GitHub Pages (`Source: GitHub Actions`). Never commit `dist/` or `.astro/`.

---

## Design & Editorial Principles

- **Aesthetic**: **Editorial Research + Interactive Lab** (Stripe Press / Distill.pub / Swiss grid discipline — warm paper `#F6F4EF` & deep ink `#141413` in light mode; obsidian `#111110` & warm stone `#ECE9E1` in dark mode; sharp 1px hairlines; zero generic SaaS rounded-shadow-card clutter).
- **1-Line Accent Token System**: All accent and chart colors derive from the active preset at the top of `src/styles/tokens.css` (Vermilion default, Forest Green, Deep Cobalt, Warm Amber). Never hardcode accent hex values inside components or SVG charts; reference `--color-accent*` and `--chart-*` tokens, and run `node scripts/generate-og.mjs` after changing the preset.
- **3-Tier Typography**: `Newsreader` (display/editorial serif), `Inter` + `Pretendard Variable` (body/UI sans, `word-break: keep-all` for Korean), and `JetBrains Mono` (indices, dates, metrics, tags, code).
- **Islands Architecture & Motion**: Hydrate React 19 components only where interactive (`client:visible` for lab charts, `client:idle` for global `CommandPalette`); static prose and index shells must ship 0KB page-level React JS. Respect `prefers-reduced-motion` across all transitions, intervals, and ambient video loops.
- **Rule Sync**: Keep `AGENTS.md` and `CLAUDE.md` synchronized whenever updating repository instructions.
