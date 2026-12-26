# Portfolio — Project Instructions (Astro 7 v2)

Static personal portfolio & long-form journal published to GitHub Pages at `https://uichan-lee.github.io/`.
Built with **Astro 7 + MDX + React 19 Islands + strict TypeScript** and deployed via GitHub Actions (Node 24).

Ricky's global preferences in `~/.claude/CLAUDE.md` apply. This file covers repository-specific architecture and rules.

---

## Active Rebuild Handoff Rule (`REBUILD.md`)

**While `REBUILD.md` exists in the repository root, this site is actively executing a phased rebuild on branch `rebuild/astro-v2`.**

At the start of **every** new session:
1. Read [REBUILD.md](REBUILD.md) completely — it is the single source of truth for locked-in design decisions, branch safety, and Phase 0–6 status.
2. Check `git branch --show-current` (must be `rebuild/astro-v2` — **never** modify or push to `main` unless Ricky explicitly approves the final Phase 6 merge).
3. Work strictly within the requested Phase.
4. Before concluding a Phase:
   - Run `npm run build` (`astro check && astro build`) and verify zero errors/warnings.
   - Update `REBUILD.md` (status checkbox, commit hash, and concise entry in Section 4).
   - Commit cleanly on `rebuild/astro-v2`.
   - Always end your final reply with the standardized **`다음 세션 안내`** handoff block defined in `REBUILD.md` Section 5, explicitly stating the **recommended Gemini model & thinking level** for the next Phase and the copy-paste starter prompt.

---

## Architecture & Commands

```bash
npm run dev      # local Astro dev server with HMR
npm run build    # astro check && astro build → dist/
npm run preview  # preview production dist/ locally
```

- **Config**: `astro.config.mjs`
  - `site: 'https://uichan-lee.github.io'`
  - `trailingSlash: 'always'` — preserves exact URL parity with `/ko/` and legacy `/p/<slug>/` routes.
  - `markdown.processor`: `unified({ remarkPlugins: [remarkMath], rehypePlugins: [rehypeKatex] })` from `@astrojs/markdown-remark` (do **not** use the deprecated top-level `markdown.remarkPlugins` / `markdown.rehypePlugins` keys).
  - `shikiConfig`: dual light/dark themes (`github-light-default`, `github-dark-default`) with `defaultColor: false` so CSS theme tokens switch instantaneously.
  - `i18n`: `defaultLocale: 'en'`, `locales: ['en', 'ko']`, `routing.prefixDefaultLocale: false`.
- **Content Layer**: `src/content.config.ts` uses Astro 7's `glob()` loader from `astro/loaders` and `z` from `astro/zod`.
  - `articles` (`src/content/articles/`): curated long-form MDX essays (`/writing/<slug>/`).
  - `archive` (`src/content/archive/`): legacy 77 study/topic notes (`/archive/` index + `/p/<slug>/` preserved URLs).
- **Routing & Layouts**:
  - Share layouts and components between EN (`/`) and KO (`/ko/`) — **never** duplicate full HTML templates.
  - Use `<ClientRouter />` from `astro:transitions` (not the removed `<ViewTransitions />`).
  - Re-apply `data-theme` on `astro:after-swap` so theme state persists across view transitions.
- **Staging Data (temporary until Phases 2 & 4 migrate them)**:
  - `_legacy_data/` holds `projects.js`, `experiences.js`, `writings.js`, `analytics.js`, and `title-overrides.json`.
  - `posts/` holds the 77 source Markdown notes + `attachments/`.
  - `public/assets/` holds `profile.png`, `UichanLee_Resume.pdf`, `og-image.png`, and `og-image.jpg`.
  - Legacy Vanilla v1 (before rebuild) is permanently preserved on git tag `legacy-vanilla-v1`.
- **URL Encoding**: Legacy slugs contain Hangul — always `encodeURIComponent` when constructing links/paths.
- **Deployment**: `.github/workflows/deploy.yml` builds with Node 24 (`npm ci && npm run build`) and deploys `./dist` to GitHub Pages. Never commit `dist/` or `.astro/`.

---

## Design & Editorial Principles

- Follow the locked-in aesthetic in `REBUILD.md` Section 2: **Editorial Research + Interactive Lab** (warm paper `#F6F4EF` / obsidian `#111110`, 1px Swiss grid hairlines, 1-line swappable accent in `src/styles/tokens.css`, `Newsreader` + `Inter`/`Pretendard` + `JetBrains Mono`).
- Keep client JS minimal (**Islands architecture**): interactive React components hydrate only where needed (`client:visible` / `client:idle`); prose and static layout ship 0KB JS.
- Respect `prefers-reduced-motion` on all animations and video loops.
- Keep `AGENTS.md` and `CLAUDE.md` synchronized when making repo-rule updates.
