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
const PROFILE_PATH = path.join(ROOT, 'public/assets/profile.jpeg');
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
const accentC2 = extractHex(activeLine, '--preset-c2-l', '#235B6B');

const profileMime = PROFILE_PATH.endsWith('.png') ? 'image/png' : 'image/jpeg';
const profileDataUri = `data:${profileMime};base64,${fs.readFileSync(PROFILE_PATH).toString('base64')}`;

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
    .canvas {
      position: relative;
      width: 1200px;
      height: 630px;
      padding: 44px 52px;
      display: grid;
      grid-template-rows: auto 1fr auto;
      background-color: #F6F4EF;
      background-image:
        linear-gradient(to right, rgba(223, 220, 211, 0.5) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(223, 220, 211, 0.5) 1px, transparent 1px);
      background-size: 60px 60px;
    }
    .frame {
      position: relative;
      width: 100%;
      height: 100%;
      border: 1px solid #C6C1B5;
      background: rgba(246, 244, 239, 0.94);
      display: grid;
      grid-template-rows: 52px 1fr 56px;
    }
    .topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 32px;
      border-bottom: 1px solid #DFDCD3;
      font-family: 'JetBrains Mono', monospace;
      font-size: 13px;
      letter-spacing: 0.08em;
      color: #57554F;
    }
    .topbar__left {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: ${accentLight};
      display: inline-block;
    }
    .topbar__right {
      color: ${accentLight};
      font-weight: 500;
    }
    .body {
      display: grid;
      grid-template-columns: 1fr 330px;
      min-height: 0;
    }
    .left {
      padding: 36px 36px 32px 36px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      border-right: 1px solid #DFDCD3;
    }
    .eyebrow {
      font-family: 'JetBrains Mono', monospace;
      font-size: 13px;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: ${accentLight};
      margin-bottom: 14px;
    }
    .name {
      font-family: 'Newsreader', Georgia, serif;
      font-optical-sizing: auto;
      font-size: 68px;
      font-weight: 500;
      line-height: 1.02;
      letter-spacing: -0.025em;
      color: #141413;
      margin-bottom: 16px;
    }
    .tagline {
      font-family: 'Newsreader', Georgia, serif;
      font-size: 27px;
      line-height: 1.32;
      color: #3D3B37;
      max-width: 28ch;
    }
    .tagline em {
      font-style: italic;
      color: ${accentLight};
    }
    .pillars {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: 22px;
    }
    .chip {
      font-family: 'JetBrains Mono', monospace;
      font-size: 13px;
      color: #141413;
      background: #EDEAE2;
      border: 1px solid #C6C1B5;
      padding: 7px 13px;
    }
    .right {
      display: flex;
      flex-direction: column;
      background: #F1EFE9;
    }
    .signal-box {
      flex: 1;
      border-bottom: 1px solid #DFDCD3;
      position: relative;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .portrait-row {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 18px 22px;
      background: #F6F4EF;
    }
    .portrait-wrap {
      width: 68px;
      height: 92px;
      border: 1px solid #C6C1B5;
      background: #EDEAE2;
      overflow: hidden;
      flex-shrink: 0;
    }
    .portrait-wrap img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center 22%;
      filter: contrast(1.02) saturate(0.92);
    }
    .portrait-meta {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .portrait-meta__role {
      font-size: 14px;
      font-weight: 600;
      color: #141413;
    }
    .portrait-meta__sub {
      font-family: 'JetBrains Mono', monospace;
      font-size: 11.5px;
      color: #57554F;
      line-height: 1.45;
    }
    .bottombar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 32px;
      border-top: 1px solid #DFDCD3;
      font-family: 'JetBrains Mono', monospace;
      font-size: 13px;
      color: #57554F;
    }
    .bottombar__url {
      color: #141413;
      font-weight: 500;
    }
  </style>
</head>
<body>
  <div class="canvas">
    <div class="frame">
      <div class="topbar">
        <div class="topbar__left">
          <span class="dot"></span>
          <span>UICHAN LEE // PORTFOLIO &amp; RESEARCH JOURNAL</span>
        </div>
        <div class="topbar__right">UC BERKELEY · CDSS</div>
      </div>

      <div class="body">
        <div class="left">
          <div>
            <div class="eyebrow">DATA SCIENCE · DEC 2026</div>
            <h1 class="name">Uichan Lee</h1>
            <p class="tagline">
              Statistical modeling, <em>causal inference</em>, and agentic systems.
            </p>
          </div>
          <div class="pillars">
            <span class="chip">Quantitative Signals</span>
            <span class="chip">Causal Inference</span>
            <span class="chip">Multi-Agent A2A</span>
          </div>
        </div>

        <div class="right">
          <div class="signal-box">
            <svg viewBox="0 0 330 290" width="330" height="290" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="og-grid" width="22" height="22" patternUnits="userSpaceOnUse">
                  <path d="M 22 0 L 0 0 0 22" fill="none" stroke="#E4E0D6" stroke-width="1" />
                </pattern>
                <linearGradient id="og-wash" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="${accentLight}" stop-opacity="0.22" />
                  <stop offset="100%" stop-color="${accentLight}" stop-opacity="0" />
                </linearGradient>
              </defs>
              <rect width="330" height="290" fill="#F1EFE9" />
              <rect width="330" height="290" fill="url(#og-grid)" />
              <line x1="0" y1="145" x2="330" y2="145" stroke="#C6C1B5" stroke-width="1" stroke-dasharray="3 4" />
              <line x1="165" y1="0" x2="165" y2="290" stroke="#C6C1B5" stroke-width="1" stroke-dasharray="3 4" />
              <path
                d="M 18 228 C 72 224, 102 186, 134 138 C 156 105, 174 96, 198 112 C 228 132, 256 186, 312 220"
                fill="none" stroke="${accentC2}" stroke-width="2" opacity="0.85"
              />
              <path
                d="M 18 238 C 76 232, 114 166, 146 104 C 166 66, 184 58, 206 78 C 234 104, 258 176, 312 226 L 312 260 L 18 260 Z"
                fill="url(#og-wash)"
              />
              <path
                d="M 18 238 C 76 232, 114 166, 146 104 C 166 66, 184 58, 206 78 C 234 104, 258 176, 312 226"
                fill="none" stroke="${accentLight}" stroke-width="2.75"
              />
              <line x1="178" y1="64" x2="178" y2="238" stroke="${accentLight}" stroke-width="1.2" stroke-dasharray="2 3" />
              <circle cx="178" cy="64" r="5" fill="#F6F4EF" stroke="${accentLight}" stroke-width="2.5" />
              <circle cx="178" cy="102" r="3.5" fill="#F6F4EF" stroke="${accentC2}" stroke-width="2" />
              <text x="16" y="26" fill="#6B675F" font-family="JetBrains Mono, monospace" font-size="10.5" letter-spacing="0.8">
                SIGNAL FIELD // σ = 1.00
              </text>
              <text x="314" y="274" text-anchor="end" fill="#6B675F" font-family="JetBrains Mono, monospace" font-size="10">
                37.8715°N 122.2730°W
              </text>
            </svg>
          </div>
          <div class="portrait-row">
            <div class="portrait-wrap">
              <img src="${profileDataUri}" alt="Uichan Lee" />
            </div>
            <div class="portrait-meta">
              <div class="portrait-meta__role">B.A. Data Science</div>
              <div class="portrait-meta__sub">Berkeley, CA &amp; Seoul, KR<br />Interactive Lab · Essays</div>
            </div>
          </div>
        </div>
      </div>

      <div class="bottombar">
        <span>EDITORIAL RESEARCH + INTERACTIVE LAB</span>
        <span class="bottombar__url">uichan-lee.github.io</span>
      </div>
    </div>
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
  console.log(`Generated OG cards (accent=${accentLight}, secondary=${accentC2}):`);
  console.log(`  - ${path.relative(ROOT, OUT_PNG)} (${pngSize} KB)`);
  console.log(`  - ${path.relative(ROOT, OUT_JPG)} (${jpgSize} KB)`);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
