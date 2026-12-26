#!/usr/bin/env node
/**
 * Full-site post-build QA & audit suite for Uichan Lee's Astro 7 v2 portfolio.
 *
 * Verifies across src/ and dist/:
 *   1. Zero undefined CSS custom properties (var(--*)) across src/
 *   2. Zero stray .DS_Store files inside dist/ + all required static/media assets present
 *   3. robots.txt Sitemap targets & sitemap-index.xml / sitemap-0.xml parity (404 excluded)
 *   4. Internal href / src / poster paths & #fragment anchors across all generated HTML pages
 *   5. SEO metadata, symmetric EN/KO hreflang, Open Graph dimensions/alt, and JSON-LD @graph
 *   6. Accessibility invariants (lang attribute, #main skip target, img[alt], single h1 on templates)
 *   7. Islands JS hydration budget (0 page-body React islands on static prose routes)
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
    fail(
      `Found stray .DS_Store inside dist/: ${dsStores.map((f) => path.relative(ROOT, f)).join(', ')}`,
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
    'assets/profile.jpeg',
    'assets/og-image.jpg',
    'assets/og-image.png',
    'assets/hero-ambient.webm',
    'assets/hero-ambient.mp4',
    'assets/hero-ambient-poster.webp',
    'assets/cover-calibrating-regime-signals.webp',
  ];

  for (const rel of requiredAssets) {
    const full = path.join(DIST, rel);
    if (!fs.existsSync(full)) {
      fail(`Missing required build artifact: dist/${rel}`);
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
  if (htmlFiles.length < 96) {
    fail(`Expected at least 96 HTML pages in dist/, found ${htmlFiles.length}`);
  }

  const htmlCache = new Map();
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
    const isKoRoute = rel === 'ko/index.html' || rel.startsWith('ko/');
    const isArchiveNote = rel.startsWith('p/');
    const is404 = rel === '404.html';
    const isWorkDetail = /^(?:ko\/)?work\/[^/]+\/index\.html$/.test(rel);
    const isArticleDetail = /^(?:ko\/)?writing\/[^/]+\/index\.html$/.test(rel);
    const isStaticProseShell =
      isArchiveNote ||
      is404 ||
      rel === 'writing/index.html' ||
      rel === 'ko/writing/index.html' ||
      rel === 'archive/index.html' ||
      rel === 'ko/archive/index.html';

    // 1. <html lang> & skip-link target #main
    const htmlLang = (html.match(/<html[^>]*\blang="([^"]+)"/) || [])[1];
    const expectedLang = isKoRoute ? 'ko' : 'en';
    if (htmlLang !== expectedLang) {
      fail(`[${rel}] Expected <html lang="${expectedLang}">, found "${htmlLang}"`);
    }
    if (!ids.has('main')) {
      fail(`[${rel}] Missing <main id="main"> skip-link target`);
    }

    // 2. Single <h1> on all site template pages (archive notes author internal Markdown # headings)
    if (!isArchiveNote) {
      const h1Count = (html.match(/<h1[\s>]/g) || []).length;
      if (h1Count !== 1) {
        fail(`[${rel}] Expected exactly 1 <h1>, found ${h1Count}`);
      }
    }

    // 3. Core SEO meta & canonical
    if (!/<title>[^<]+<\/title>/.test(html)) {
      fail(`[${rel}] Missing or empty <title>`);
    }
    if (!/<meta name="description" content="[^"]+">/.test(html)) {
      fail(`[${rel}] Missing or empty <meta name="description">`);
    }
    if (!new RegExp(`<link rel="canonical" href="${SITE_ORIGIN}/[^"]*">`).test(html)) {
      fail(`[${rel}] Missing or invalid canonical link`);
    }
    if (!html.includes('<link rel="sitemap" href="/sitemap-index.xml">')) {
      fail(`[${rel}] Missing <link rel="sitemap" href="/sitemap-index.xml">`);
    }

    // 4. Symmetric hreflang checks
    const hreflangs = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)];
    if (isArchiveNote || is404) {
      if (hreflangs.length > 0) {
        fail(`[${rel}] Non-mirrored page should not emit hreflang alternates`);
      }
    } else {
      const langs = new Set(hreflangs.map((m) => m[1]));
      if (!langs.has('en') || !langs.has('ko') || !langs.has('x-default')) {
        fail(`[${rel}] Mirrored route missing en/ko/x-default hreflang tags`);
      }
      for (const [, , href] of hreflangs) {
        if (!href.startsWith(`${SITE_ORIGIN}/`)) {
          fail(`[${rel}] Invalid hreflang origin: ${href}`);
          continue;
        }
        const targetDisk = resolveDistPath(href.slice(SITE_ORIGIN.length));
        if (!targetDisk || !fs.existsSync(targetDisk)) {
          fail(`[${rel}] hreflang points to nonexistent page: ${href}`);
        }
      }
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
      const imgDisk = resolveDistPath(ogImg.slice(SITE_ORIGIN.length));
      if (!imgDisk || !fs.existsSync(imgDisk)) {
        fail(`[${rel}] og:image file does not exist in dist/: ${ogImg}`);
      }
      if (ogImg.endsWith('/assets/og-image.jpg') && (ogW !== '1200' || ogH !== '630')) {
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
    }

    if (isStaticProseShell) {
      const islands = [...markupOnly.matchAll(/<astro-island\b([^>]*)>/g)];
      const nonCmdk = islands.filter((m) => !m[1].includes('CommandPalette'));
      if (nonCmdk.length > 0) {
        fail(`[${rel}] Static prose route unexpectedly hydrates ${nonCmdk.length} page React island(s)`);
      }
    }

    // 8. Internal links, media sources & fragment anchors
    for (const attrMatch of markupOnly.matchAll(/\b(?:href|src|poster)="([^"]+)"/g)) {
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
