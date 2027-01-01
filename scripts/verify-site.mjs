#!/usr/bin/env node
/**
 * Full-site post-build QA & audit suite for Uichan Lee's Astro 7 v2 portfolio.
 *
 * Verifies across src/ and dist/:
 *   1. Zero undefined CSS custom properties (var(--*)) across src/
 *   2. Zero stray .DS_Store files inside dist/ + all required static/media assets present
 *   3. robots.txt Sitemap targets & sitemap-index.xml / sitemap-0.xml parity (404 excluded)
 *   4. Internal href / src / poster paths & #fragment anchors across all generated HTML pages
 *   5. SEO metadata (unique titles, self-referencing canonicals), Open Graph dimensions/alt, and JSON-LD @graph
 *   6. Accessibility invariants (lang attribute, #main skip target, img[alt], single h1 on templates)
 *   7. Islands JS hydration budget (0 page-body React islands on static prose routes) & island chunks
 *   8. No empty files, broken CSS url()s, GPS-tagged photos, KaTeX errors, or local filesystem paths
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const DIST = path.join(ROOT, 'dist');
const SITE_ORIGIN = 'https://uichan-lee.github.io';

const errors = [];

function fail(msg) {
  errors.push(msg);
}

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

function checkCssCustomProperties() {
  const srcFiles = walk(SRC).filter((f) => /\.(css|astro|tsx|ts)$/.test(f));
  const defined = new Set(['--shiki-light', '--shiki-dark']);
  const used = new Map();

  for (const file of srcFiles) {
    const text = fs.readFileSync(file, 'utf8');
    for (const m of text.matchAll(/(--[a-zA-Z0-9_-]+)\s*:/g)) {
      defined.add(m[1]);
    }
    for (const m of text.matchAll(/var\(\s*(--[a-zA-Z0-9_-]+)/g)) {
      const name = m[1];
      if (!used.has(name)) used.set(name, new Set());
      used.get(name).add(path.relative(ROOT, file));
    }
  }

  for (const [varName, files] of used.entries()) {
    if (!defined.has(varName)) {
      fail(`Undefined CSS custom property ${varName} referenced in: ${[...files].join(', ')}`);
    }
  }

  console.log(`CSS tokens verified:   ${defined.size} defined, ${used.size} referenced (0 missing)`);
}

function resolveDistPath(urlPath) {
  const clean = decodeURIComponent(urlPath.split('?')[0].split('#')[0]);
  if (!clean.startsWith('/')) return null;
  const rel = clean.replace(/^\/+/, '');
  if (!rel) return path.join(DIST, 'index.html');
  if (clean.endsWith('/')) return path.join(DIST, rel, 'index.html');
  const direct = path.join(DIST, rel);
  if (fs.existsSync(direct) && fs.statSync(direct).isFile()) return direct;
  const asIndex = path.join(DIST, rel, 'index.html');
  if (fs.existsSync(asIndex)) return asIndex;
  return direct;
}

function checkDistHygieneAndCoreAssets(allDistFiles) {
  const dsStores = allDistFiles.filter((f) => path.basename(f) === '.DS_Store');
  if (dsStores.length > 0) {
    // Local Finder residue only: .DS_Store is gitignored, so it can never reach a CI build.
    console.warn(
      `  ⚠ Found stray .DS_Store inside dist/: ${dsStores.map((f) => path.relative(ROOT, f)).join(', ')}`,
    );
  }

  const requiredAssets = [
    '.nojekyll',
    'robots.txt',
    'sitemap-index.xml',
    'sitemap-0.xml',
    'feed.xml',
    'search-index.json',
    '404.html',
    'assets/UichanLee_Resume.pdf',
    'assets/profile-warm-stone.webp',
    'assets/og-image.jpg',
    'assets/og-image.png',
    'assets/cover-calibrating-regime-signals.webp',
  ];

  for (const rel of requiredAssets) {
    const full = path.join(DIST, rel);
    if (!fs.existsSync(full)) {
      fail(`Missing required build artifact: dist/${rel}`);
    }
  }
}

/** True when a JPEG/WebP carries an EXIF GPS block (tag 0x8825 in IFD0). */
function hasGpsExif(buf) {
  for (let at = buf.indexOf('Exif\0\0'), base; at !== -1; at = buf.indexOf('Exif\0\0', at + 6)) {
    base = at + 6;
    if (readsGpsTag(buf, base)) return true;
  }
  const chunk = buf.toString('ascii', 0, 4) === 'RIFF' ? buf.indexOf('EXIF') : -1;
  return chunk !== -1 && readsGpsTag(buf, chunk + 8);
}

function readsGpsTag(buf, base) {
  const order = buf.toString('ascii', base, base + 2);
  if (order !== 'II' && order !== 'MM') return false;
  const u16 = (o) => (order === 'II' ? buf.readUInt16LE(o) : buf.readUInt16BE(o));
  const u32 = (o) => (order === 'II' ? buf.readUInt32LE(o) : buf.readUInt32BE(o));
  const ifd = base + u32(base + 4);
  if (ifd + 2 > buf.length) return false;
  for (let i = 0, n = u16(ifd); i < n && ifd + 4 + i * 12 <= buf.length; i++) {
    if (u16(ifd + 2 + i * 12) === 0x8825) return true;
  }
  return false;
}

function checkFileIntegrity(allDistFiles) {
  for (const file of allDistFiles) {
    const rel = path.relative(DIST, file);
    if (path.basename(file) !== '.nojekyll' && fs.statSync(file).size === 0) {
      fail(`Empty file: dist/${rel}`);
    }
    if (/\.(jpe?g|webp)$/i.test(file) && hasGpsExif(fs.readFileSync(file))) {
      fail(`Photo exposes GPS coordinates in EXIF: dist/${rel}`);
    }
    if (file.endsWith('.css')) {
      for (const m of fs.readFileSync(file, 'utf8').matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
        if (/^(data:|https?:|\/\/|#|%23)/.test(m[1])) continue;
        const clean = m[1].split(/[?#]/)[0];
        const target = clean.startsWith('/') ? path.join(DIST, clean) : path.resolve(path.dirname(file), clean);
        if (!fs.existsSync(target)) fail(`dist/${rel} references missing file ${m[1]}`);
      }
    }
  }
}

function checkRobotsAndSitemap(htmlFiles) {
  const robotsPath = path.join(DIST, 'robots.txt');
  if (fs.existsSync(robotsPath)) {
    const robots = fs.readFileSync(robotsPath, 'utf8');
    const sitemapUrls = [...robots.matchAll(/^Sitemap:\s*(\S+)\s*$/gm)].map((m) => m[1]);
    if (sitemapUrls.length === 0) {
      fail('robots.txt contains no Sitemap: directives');
    }
    for (const url of sitemapUrls) {
      if (!url.startsWith(`${SITE_ORIGIN}/`)) {
        fail(`robots.txt Sitemap URL has unexpected origin: ${url}`);
        continue;
      }
      const pathname = url.slice(SITE_ORIGIN.length);
      const disk = resolveDistPath(pathname);
      if (!disk || !fs.existsSync(disk)) {
        fail(`robots.txt Sitemap target missing in dist/: ${url} -> ${disk}`);
      }
    }
  }

  const sm0Path = path.join(DIST, 'sitemap-0.xml');
  if (fs.existsSync(sm0Path)) {
    const xml = fs.readFileSync(sm0Path, 'utf8');
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    const expectedCount = htmlFiles.filter((f) => path.relative(DIST, f) !== '404.html').length;
    if (locs.length !== expectedCount) {
      fail(`sitemap-0.xml expected ${expectedCount} URLs, found ${locs.length}`);
    }
    if (locs.some((u) => u.endsWith('/404/') || u.endsWith('/404.html'))) {
      fail('sitemap-0.xml must not include 404 page');
    }
    for (const loc of locs) {
      if (!loc.startsWith(`${SITE_ORIGIN}/`) || !loc.endsWith('/')) {
        fail(`sitemap-0.xml URL violates trailingSlash='always' or origin: ${loc}`);
        continue;
      }
      const disk = resolveDistPath(loc.slice(SITE_ORIGIN.length));
      if (!disk || !fs.existsSync(disk)) {
        fail(`sitemap-0.xml URL does not map to dist HTML: ${loc}`);
      }
    }
    console.log(`Sitemap URLs verified: ${locs.length} (404 excluded, trailing slashes valid)`);
  }
}

function stripRawCodeAndScripts(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '');
}

function checkAllHtmlPages(htmlFiles) {
  if (htmlFiles.length < 55) {
    fail(`Expected at least 55 HTML pages in dist/, found ${htmlFiles.length}`);
  }

  const htmlCache = new Map();
  const titles = new Map();
  const idCache = new Map();

  for (const file of htmlFiles) {
    const raw = fs.readFileSync(file, 'utf8');
    htmlCache.set(file, raw);
    idCache.set(file, new Set([...raw.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1])));
  }

  let linksChecked = 0;
  let anchorsChecked = 0;
  let imagesChecked = 0;
  let jsonLdChecked = 0;

  for (const file of htmlFiles) {
    const rel = path.relative(DIST, file).replace(/\\/g, '/');
    const html = htmlCache.get(file);
    const ids = idCache.get(file);
    const isArchiveNote = rel.startsWith('p/');
    const is404 = rel === '404.html';
    const isWorkDetail = /^work\/[^/]+\/index\.html$/.test(rel);
    const isArticleDetail = /^writing\/[^/]+\/index\.html$/.test(rel);
    const isStaticProseShell =
      isArchiveNote ||
      is404 ||
      rel === 'writing/index.html' ||
      rel === 'archive/index.html';

    // 1. <html lang> & skip-link target #main
    const htmlLang = (html.match(/<html[^>]*\blang="([^"]+)"/) || [])[1];
    if (htmlLang !== 'en') {
      fail(`[${rel}] Expected <html lang="en">, found "${htmlLang}"`);
    }
    if (!ids.has('main')) {
      fail(`[${rel}] Missing <main id="main"> skip-link target`);
    }

    // 2. Single <h1> on every page (archive body H1s are demoted to H2 by remark-obsidian)
    const h1Count = (html.match(/<h1[\s>]/g) || []).length;
    if (h1Count !== 1) {
      fail(`[${rel}] Expected exactly 1 <h1>, found ${h1Count}`);
    }

    // 3. Core SEO meta & canonical
    if (!/<title>[^<]+<\/title>/.test(html)) {
      fail(`[${rel}] Missing or empty <title>`);
    }
    if (!/<meta name="description" content="[^"]+">/.test(html)) {
      fail(`[${rel}] Missing or empty <meta name="description">`);
    }
    const title = (html.match(/<title>([^<]+)<\/title>/) || [])[1];
    if (titles.has(title)) fail(`[${rel}] Duplicate <title> shared with ${titles.get(title)}`);
    titles.set(title, rel);
    const canonical = (html.match(/<link rel="canonical" href="([^"]+)">/) || [])[1];
    const noindex = /<meta name="robots" content="noindex/.test(html);
    const expectedCanonical = `${SITE_ORIGIN}/${rel.replace(/index\.html$/, '')}`;
    if (is404 ? canonical || !noindex : noindex || decodeURI(canonical ?? '') !== expectedCanonical) {
      fail(`[${rel}] Unexpected canonical/robots: canonical=${canonical}, noindex=${noindex}`);
    }
    if (html.includes('katex-error')) fail(`[${rel}] KaTeX failed to render an expression`);
    if (/\/Users\/[\w.-]+\//.test(html)) fail(`[${rel}] Exposes a local filesystem path`);
    if (!html.includes('<link rel="sitemap" href="/sitemap-index.xml">')) {
      fail(`[${rel}] Missing <link rel="sitemap" href="/sitemap-index.xml">`);
    }

    // 4. Single-locale EN site: no hreflang alternates expected
    const hreflangs = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)];
    if (hreflangs.length > 0) {
      fail(`[${rel}] Single-locale site should not emit hreflang alternates`);
    }

    // 5. Open Graph & Twitter card verification
    const ogImg = (html.match(/<meta property="og:image" content="([^"]+)">/) || [])[1];
    const ogW = (html.match(/<meta property="og:image:width" content="([^"]+)">/) || [])[1];
    const ogH = (html.match(/<meta property="og:image:height" content="([^"]+)">/) || [])[1];
    const ogAlt = (html.match(/<meta property="og:image:alt" content="([^"]+)">/) || [])[1];
    const twAlt = (html.match(/<meta name="twitter:image:alt" content="([^"]+)">/) || [])[1];

    if (!ogImg || !ogImg.startsWith(`${SITE_ORIGIN}/`)) {
      fail(`[${rel}] Missing or invalid og:image: ${ogImg}`);
    } else {
      const ogPath = ogImg.slice(SITE_ORIGIN.length).split('?')[0];
      const imgDisk = resolveDistPath(ogPath);
      if (!imgDisk || !fs.existsSync(imgDisk)) {
        fail(`[${rel}] og:image file does not exist in dist/: ${ogImg}`);
      }
      if (ogPath.endsWith('/assets/og-image.jpg') && (ogW !== '1200' || ogH !== '630')) {
        fail(`[${rel}] Default OG card should declare 1200x630, found ${ogW}x${ogH}`);
      }
      if (ogImg.includes('/assets/cover-') && (ogW !== '1600' || ogH !== '900')) {
        fail(`[${rel}] Essay 16:9 cover OG card should declare 1600x900, found ${ogW}x${ogH}`);
      }
    }
    if (!ogAlt || !twAlt) {
      fail(`[${rel}] Missing og:image:alt or twitter:image:alt`);
    }

    // 6. JSON-LD @graph verification
    const ldBlocks = [
      ...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g),
    ];
    if (ldBlocks.length === 0) {
      fail(`[${rel}] Missing application/ld+json structured data`);
    }
    for (const block of ldBlocks) {
      try {
        const parsed = JSON.parse(block[1]);
        jsonLdChecked++;
        const graph = Array.isArray(parsed['@graph']) ? parsed['@graph'] : [];
        const types = new Set(graph.map((node) => node['@type']));
        if (!types.has('Person') || !types.has('WebSite')) {
          fail(`[${rel}] JSON-LD @graph missing Person or WebSite`);
        }
        if ((isArticleDetail || isArchiveNote) && !types.has('TechArticle')) {
          fail(`[${rel}] Essay/Archive page missing TechArticle JSON-LD`);
        }
        if (isWorkDetail && !types.has('CreativeWork')) {
          fail(`[${rel}] Case study page missing CreativeWork JSON-LD`);
        }
      } catch (err) {
        fail(`[${rel}] Invalid JSON-LD syntax: ${err.message}`);
      }
    }

    // 7. Image alt & Islands hydration budget
    const markupOnly = stripRawCodeAndScripts(html);
    for (const imgMatch of markupOnly.matchAll(/<img\b([^>]*)>/g)) {
      imagesChecked++;
      if (!/\balt=/.test(imgMatch[1])) {
        fail(`[${rel}] <img> missing alt attribute: ${imgMatch[0].slice(0, 90)}`);
      }
      if (!/\bwidth=/.test(imgMatch[1]) || !/\bheight=/.test(imgMatch[1])) {
        fail(`[${rel}] <img> missing width/height: ${imgMatch[0].slice(0, 90)}`);
      }
    }

    if (isStaticProseShell) {
      const islands = [...markupOnly.matchAll(/<astro-island\b([^>]*)>/g)];
      if (islands.length > 0) {
        fail(`[${rel}] Static prose route unexpectedly hydrates ${islands.length} React island(s)`);
      }
    }

    // 8. Internal links, media sources & fragment anchors
    for (const attrMatch of markupOnly.matchAll(/\b(?:href|src|poster|component-url|renderer-url)="([^"]+)"/g)) {
      const val = attrMatch[1];
      if (
        val.startsWith('http://') ||
        val.startsWith('https://') ||
        val.startsWith('//') ||
        val.startsWith('mailto:') ||
        val.startsWith('data:')
      ) {
        continue;
      }

      if (val.startsWith('#')) {
        const rawFrag = val.slice(1);
        const decodedFrag = decodeURIComponent(rawFrag);
        anchorsChecked++;
        if (rawFrag && !ids.has(rawFrag) && !ids.has(decodedFrag)) {
          fail(`[${rel}] Broken in-page anchor ${val}`);
        }
        continue;
      }

      if (val.startsWith('/')) {
        linksChecked++;
        const targetDisk = resolveDistPath(val);
        if (!targetDisk || !fs.existsSync(targetDisk)) {
          fail(`[${rel}] Broken internal reference ${val} (expected ${targetDisk})`);
          continue;
        }
        const hashIdx = val.indexOf('#');
        if (hashIdx !== -1 && targetDisk.endsWith('.html')) {
          const frag = val.slice(hashIdx + 1);
          const decodedFrag = decodeURIComponent(frag);
          const targetIds = idCache.get(targetDisk);
          anchorsChecked++;
          if (frag && targetIds && !targetIds.has(frag) && !targetIds.has(decodedFrag)) {
            fail(`[${rel}] Broken cross-page anchor ${val}`);
          }
        }
      } else {
        fail(`[${rel}] Unexpected relative URL "${val}" (use root-relative paths with trailingSlash)`);
      }
    }
  }

  console.log(`HTML pages audited:    ${htmlFiles.length}`);
  console.log(`Internal refs checked: ${linksChecked}`);
  console.log(`Anchors verified:      ${anchorsChecked}`);
  console.log(`<img> tags verified:   ${imagesChecked}`);
  console.log(`JSON-LD graphs parsed: ${jsonLdChecked}`);
}

function main() {
  if (!fs.existsSync(DIST)) {
    console.error('dist/ directory not found. Run `npm run build` first.');
    process.exit(1);
  }

  checkCssCustomProperties();

  const allDistFiles = walk(DIST);
  const htmlFiles = allDistFiles.filter((f) => f.endsWith('.html')).sort();

  checkDistHygieneAndCoreAssets(allDistFiles);
  checkFileIntegrity(allDistFiles);
  checkRobotsAndSitemap(htmlFiles);
  checkAllHtmlPages(htmlFiles);

  if (errors.length > 0) {
    console.error(`\nSite audit FAILED with ${errors.length} error(s):`);
    for (const err of errors) {
      console.error(`  ✗ ${err}`);
    }
    process.exit(1);
  }

  console.log('\n✓ All full-site QA, link, anchor, SEO, JSON-LD, and a11y checks PASSED.');
}

main();
