#!/usr/bin/env node
/**
 * Deterministically renders the 1200x630 Editorial Research Open Graph card
 * (public/assets/og-image.png and public/assets/og-image.jpg) using local
 * Headless Chrome, reading the active accent preset from src/styles/tokens.css.
 *
 * Usage:
 *   node scripts/generate-og.mjs
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const TOKENS_PATH = path.join(ROOT, 'src/styles/tokens.css');
const OUT_PNG = path.join(ROOT, 'public/assets/og-image.png');
const OUT_JPG = path.join(ROOT, 'public/assets/og-image.jpg');

const CHROME_BIN =
  process.env.CHROME_BIN ||
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

if (!fs.existsSync(CHROME_BIN)) {
  console.error(`Chrome binary not found at: ${CHROME_BIN}`);
  process.exit(1);
}

// Parse active accent line from tokens.css (first uncommented --preset-l declaration)
const tokensCss = fs.readFileSync(TOKENS_PATH, 'utf8');
const activeLine = tokensCss
  .split('\n')
  .find((line) => /^\s*--preset-l:\s*#[0-9a-fA-F]{6}/.test(line));

const extractHex = (line, varName, fallback) => {
  if (!line) return fallback;
  const m = line.match(new RegExp(`${varName}:\\s*(#[0-9a-fA-F]{6})`));
  return m ? m[1] : fallback;
};

const accentLight = extractHex(activeLine, '--preset-l', '#B83A20');

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link
    href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400&display=swap"
    rel="stylesheet"
  />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 1200px;
      height: 630px;
      overflow: hidden;
      background: #F6F4EF;
      color: #141413;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    .page {
      width: 1200px;
      height: 630px;
      padding: 56px 72px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      background: #F6F4EF;
    }
    .topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-bottom: 24px;
      border-bottom: 1px solid #DFDCD3;
      font-family: 'JetBrains Mono', monospace;
      font-size: 14px;
      letter-spacing: 0.08em;
      color: #57554F;
    }
    .topbar__brand {
      display: flex;
      align-items: center;
      gap: 12px;
      text-transform: uppercase;
    }
    .dot {
      width: 9px;
      height: 9px;
      border-radius: 50%;
      background: ${accentLight};
      display: inline-block;
    }
    .topbar__url {
      color: #141413;
      font-weight: 500;
      letter-spacing: 0.02em;
    }
    .center {
      padding: 12px 0;
      display: flex;
      flex-direction: column;
      gap: 18px;
    }
    .eyebrow {
      font-family: 'JetBrains Mono', monospace;
      font-size: 14px;
      font-weight: 500;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: ${accentLight};
    }
    .name {
      font-family: 'Newsreader', Georgia, serif;
      font-optical-sizing: auto;
      font-size: 92px;
      font-weight: 500;
      line-height: 0.98;
      letter-spacing: -0.03em;
      color: #141413;
    }
    .tagline {
      font-family: 'Newsreader', Georgia, serif;
      font-optical-sizing: auto;
      font-size: 34px;
      font-weight: 400;
      line-height: 1.28;
      letter-spacing: -0.01em;
      color: #4A4843;
    }
    .tagline em {
      font-style: italic;
      color: ${accentLight};
    }
    .meta-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      border-top: 1px solid #DFDCD3;
      padding-top: 24px;
      gap: 32px;
    }
    .meta-cell {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .meta-label {
      font-family: 'JetBrains Mono', monospace;
      font-size: 12px;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: #6B675F;
    }
    .meta-value {
      font-family: 'Inter', sans-serif;
      font-size: 17px;
      font-weight: 500;
      color: #141413;
      letter-spacing: -0.01em;
    }
  </style>
</head>
<body>
  <div class="page">
    <header class="topbar">
      <div class="topbar__brand">
        <span class="dot"></span>
        <span>Portfolio &amp; Technical Notes</span>
      </div>
      <div class="topbar__url">uichan-lee.github.io</div>
    </header>

    <main class="center">
      <div class="eyebrow">Machine Learning · LLMs · AI Systems</div>
      <h1 class="name">Uichan Lee</h1>
      <p class="tagline">LLMs, <em>machine learning</em>, and agentic systems.</p>
    </main>

    <footer class="meta-grid">
      <div class="meta-cell">
        <span class="meta-label">Education</span>
        <span class="meta-value">UC Berkeley · Data Science</span>
      </div>
      <div class="meta-cell">
        <span class="meta-label">Incoming</span>
        <span class="meta-value">Samsung Electronics DS</span>
      </div>
      <div class="meta-cell">
        <span class="meta-label">Base</span>
        <span class="meta-value">Seoul · Open to Global</span>
      </div>
    </footer>
  </div>
</body>
</html>
`;

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'og-render-'));
const tmpHtml = path.join(tmpDir, 'og.html');
fs.writeFileSync(tmpHtml, html, 'utf8');

try {
  execFileSync(
    CHROME_BIN,
    [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--window-size=1200,630',
      '--force-device-scale-factor=1',
      '--virtual-time-budget=4000',
      `--screenshot=${OUT_PNG}`,
      `file://${tmpHtml}`,
    ],
    { stdio: 'pipe' },
  );

  // Convert PNG -> high-quality JPG (< 150 KB) via ImageMagick (or sips fallback)
  try {
    execFileSync('magick', [
      OUT_PNG,
      '-strip',
      '-interlace',
      'Plane',
      '-sampling-factor',
      '4:2:0',
      '-quality',
      '88',
      OUT_JPG,
    ]);
  } catch {
    execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '88', OUT_PNG, '--out', OUT_JPG]);
  }

  const pngSize = (fs.statSync(OUT_PNG).size / 1024).toFixed(1);
  const jpgSize = (fs.statSync(OUT_JPG).size / 1024).toFixed(1);
  console.log(`Generated OG cards (accent=${accentLight}):`);
  console.log(`  - ${path.relative(ROOT, OUT_PNG)} (${pngSize} KB)`);
  console.log(`  - ${path.relative(ROOT, OUT_JPG)} (${jpgSize} KB)`);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
