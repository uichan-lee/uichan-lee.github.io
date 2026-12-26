# Visual Assets Art Direction & Google Flow Spec Sheet

> Single source of truth for generating, optimizing, and replacing visual media on `uichan-lee.github.io` (Astro 7 v2 — **Editorial Research + Interactive Lab**).

---

## 1. Visual Identity & Hard Rules

All generated media must feel like a **printed research monograph or architectural light study** (Stripe Press / Distill.pub / Swiss International Typographic Style):

- **Color Palette (locked to `src/styles/tokens.css`)**:
  - Warm editorial paper: `#F6F4EF` / `#EDEAE2`
  - Matte obsidian charcoal: `#141413` / `#111110`
  - Primary signature accent (Vermilion / Burnt Terracotta): `#B83A20` (light) / `#E56E53` (dark)
  - Secondary analytical accent (Slate Teal): `#235B6B` (light) / `#63A8BC` (dark)
- **Materiality & Lighting**:
  - Matte cotton rag paper, brushed anodized aluminum, architectural concrete, optical glass prism caustics, fine topographic contour relief, risograph / lithograph ink grain.
  - Soft, diffused directional daylight — never harsh neon rim lights.
- **Strict Anti-Patterns (NEVER include)**:
  - No glowing blue/purple AI brains, neural-net web orbs, cyberpunk grids, holographic floating HUD numbers, glossy 3D glassmorphism blobs, or text/letters inside generated images or videos.
  - No rapid camera cuts, zooms, or shaky pans in the Hero loop (motion must be calm, laminar, and non-distracting beside editorial typography).

---

## 2. Asset 1 — Hero Ambient Loop (`public/assets/hero-ambient.*`)

- **Slot**: Right column of Hero (`HeroMediaFrame.astro`), aspect ratio **5:3** (displayed at ~`480×288` to `560×336`; exported from Flow at **16:9** and center-cropped cleanly to `960×576` by `scripts/optimize-media.sh`).
- **Best Google Flow Workflow**: **2-Step Frames-to-Video (Imagen → Veo)**
  - Generating a still **First Frame** first guarantees exact editorial color & composition before animating with Veo.

### Step 1A: First Frame Prompt (Google Flow → `Create Image` / Nano Banana 3)
- **Aspect Ratio**: `16:9` (Landscape)
- **Prompt (Copy-Paste)**:
```text
Editorial architectural photograph shot on 35mm film, filling the entire frame edge to edge: close-up of a vertical fluted ribbed glass architectural partition in a quiet minimalist gallery. Soft warm late-afternoon California sunlight passes through the glass from behind, creating calm, natural out-of-focus vertical refractions of warm travertine stone, deep charcoal shadow, and a subtle warm terracotta-amber sunlit wall. Authentic Kodak Portra 400 grain, Leica M11 50mm lens, natural optical physics, serene, unedited documentary photography look, no objects, no text, no graphics.
```

### Step 1B: Motion Prompt (Google Flow → `Animate Image` / Veo)
- **Input**: Attach the best full-bleed fluted glass image from Step 1A.
- **Aspect Ratio**: `16:9` | **Duration**: `4s` (converted to seamless 8s forward+reverse boomerang loop by `scripts/optimize-media.sh`) | **Audio**: Off / Muted
- **Prompt (Copy-Paste)**:
```text
Locked tripod camera, completely still frame. Very slow, natural movement of afternoon sunlight drifting across the wall behind the vertical fluted glass, softly shifting the warm light and shadow refractions through the glass ribs. Subtle, realistic documentary cinema, no camera pan, no zoom, no cuts.
```

### Target Web Output (automated via `scripts/optimize-media.sh`)
- `public/assets/hero-ambient.webm` — `960×576` (5:3), VP9, 30fps, muted, `< 600 KB`
- `public/assets/hero-ambient.mp4` — `960×576` (5:3), H.264 `yuv420p`, `+faststart`, muted, `< 700 KB`
- `public/assets/hero-ambient-poster.webp` — `960×576`, quality 82, `< 90 KB`

---

## 3. Asset 2 — Sample Essay Cover (`public/assets/cover-calibrating-regime-signals.webp`)

- **Slot**: Featured cover plate for `src/content/articles/calibrating-regime-signals.mdx` (*Calibrating Regime-Aware Signals: Shrinkage, Bounded Sentiment, and Walk-Forward Discipline*).
- **Aspect Ratio**: `16:9` (Landscape) — displayed at `16:9` on the essay page and `16:10` on the homepage card.
- **Google Flow Mode**: Image / Imagen

### Prompt (Copy-Paste — Google Flow `Create Image`, 16:9)
```text
Minimalist architectural fine art photograph shot on medium format film: crisp geometric afternoon sunlight and deep calm shadows falling diagonally across a warm beige travertine limestone colonnade in a quiet modern museum courtyard. Clean architectural lines, warm ochre-terracotta bounce light in the sunlit strip contrasting with cool slate-gray shadow, rich natural stone texture, serene contemplative mood, Hiroshi Sugimoto and Julius Shulman inspired architectural photography, no people, no text, no diagrams, no borders.
```

### Target Web Output (automated via `scripts/optimize-media.sh`)
- `public/assets/cover-calibrating-regime-signals.webp` — `1600×900` (16:9), quality 82, `< 180 KB`

---

## 4. Asset 3 — Open Graph Social Card (`public/assets/og-image.jpg` & `.png`)

- **Dimensions**: `1200×630`
- **Generation Method**: Deterministic Headless Chrome render (`node scripts/generate-og.mjs`) rather than AI image generation, guaranteeing pixel-sharp `Newsreader` + `JetBrains Mono` typography and exact color token parity with `src/styles/tokens.css`.
- **Re-generating after a 1-line accent swap**:
  ```bash
  node scripts/generate-og.mjs
  ```

---

## 5. Asset 4 — Editorial Portrait Tone Guide (`public/assets/profile.jpeg`)

Keep `profile.jpeg` authentic (never AI-alter facial features). When refreshing or color-grading a future portrait photo to harmonize with the site:

- **Backdrop**: Matte warm neutral stone (`#E8E4DA`) or soft architectural gray-beige — avoids stark `#FFFFFF` studio blowout.
- **Lighting**: Diffused window or softbox key light at 30–45° from camera left; gentle shadow falloff on the opposite cheek (avoid flat flash).
- **Color Grading**:
  - Saturation: `-8` to `-12` (subtle editorial film restraint)
  - Contrast: `+5` with lifted blacks (matte print feel)
  - White balance: slightly warm (`+200K`) to sit naturally on `#F6F4EF` paper and `#191917` obsidian cards.
- **Framing**: Head-and-shoulders vertical portrait (`267×374` or `534×748` @2x, aspect ratio ~`5:7`), centered eyes in upper third.

---

## 6. Quick Replacement Commands

Drop downloaded Google Flow files into `_incoming_media/` (gitignored) or pass any path directly:

```bash
# Optimize Hero ambient video (Flow .mp4 → WebM + MP4 + WebP poster)
./scripts/optimize-media.sh hero ~/Downloads/flow-hero.mp4

# Optimize Sample Essay cover image (Flow .png/.jpg → 1600x900 WebP)
./scripts/optimize-media.sh cover ~/Downloads/flow-cover.png

# Regenerate 1200x630 Swiss-grid OG card from tokens.css
node scripts/generate-og.mjs
```
