#!/usr/bin/env node
/**
 * Automated post-build verifier for Phase 4.
 * Validates all /p/<slug>/ pages, attachment references, KaTeX math,
 * Obsidian syntax transforms, provenance ledgers, edge-case pages,
 * /archive/, /feed.xml, and /search-index.json inside dist/.
 *
 * Reads frontmatter directly from src/content/archive/*.md so it continues
 * to work cleanly even after _legacy_data/ and posts/ are removed.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const ARCHIVE_DIR = path.join(ROOT, 'src', 'content', 'archive');

const errors = [];
const warnings = [];

function fail(msg) {
  errors.push(msg);
}

function readLegacySlugs() {
  const files = fs.readdirSync(ARCHIVE_DIR).filter((f) => f.endsWith('.md') || f.endsWith('.mdx'));
  const slugs = [];
  for (const file of files) {
    const raw = fs.readFileSync(path.join(ARCHIVE_DIR, file), 'utf8');
    const fmMatch = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!fmMatch) {
      fail(`Missing frontmatter in src/content/archive/${file}`);
      continue;
    }
    const slugMatch = fmMatch[1].match(/^legacySlug:\s*(.+)$/m);
    if (!slugMatch) {
      fail(`Missing legacySlug in src/content/archive/${file}`);
      continue;
    }
    const val = slugMatch[1].trim();
    const parsed = val.startsWith('"') ? JSON.parse(val) : val.replace(/^'|'$/g, '');
    slugs.push(parsed.normalize('NFC'));
  }
  return slugs;
}

function stripCodeBlocks(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<pre[\s\S]*?<\/pre>/gi, '')
    .replace(/<code[\s\S]*?<\/code>/gi, '');
}

function findArchivePage(slug) {
  const p1 = path.join(DIST, 'p', slug, 'index.html');
  if (fs.existsSync(p1)) return p1;
  const p2 = path.join(DIST, 'p', encodeURIComponent(slug), 'index.html');
  if (fs.existsSync(p2)) return p2;
  return null;
}

function checkCoreFiles() {
  for (const rel of [
    'index.html',
    'archive/index.html',
    'feed.xml',
    'search-index.json',
  ]) {
    const full = path.join(DIST, rel);
    if (!fs.existsSync(full)) {
      fail(`Missing required build output: dist/${rel}`);
    }
  }
}

function checkArchivePages(slugs) {
  if (slugs.length !== 49) {
    fail(`Expected 49 archive notes in src/content/archive/, found ${slugs.length}`);
  }

  let totalImagesChecked = 0;
  let totalFilesChecked = 0;
  let totalCallouts = 0;
  let totalKatex = 0;
  let totalProvenance = 0;

  for (const slug of slugs) {
    const pagePath = findArchivePage(slug);
    if (!pagePath) {
      fail(`Missing rendered page: dist/p/${slug}/index.html`);
      continue;
    }

    const html = fs.readFileSync(pagePath, 'utf8');

    // Isolate the rendered note prose container for accurate checks
    const proseMatch = html.match(/<div class="archive-prose"[\s\S]*?<\/article>/);
    const bodyHtml = proseMatch ? proseMatch[0] : html;
    // Alt text may quote a heading such as "Double Brackets [[ ]]" (R syntax), so skip it too
    const noCode = stripCodeBlocks(bodyHtml).replace(/ alt="[^"]*"/g, '');

    // 1. KaTeX errors
    const kErrs = bodyHtml.match(/class="katex-error"/g);
    if (kErrs) {
      fail(`[${slug}] Found ${kErrs.length} KaTeX error(s)`);
    }
    totalKatex += (bodyHtml.match(/class="katex"/g) || []).length;
    totalCallouts += (bodyHtml.match(/class="obsidian-callout /g) || []).length;

    // 2. Unrendered Obsidian syntax outside <code>/<pre>
    if (noCode.includes('![[')) {
      fail(`[${slug}] Unrendered Obsidian embed (![[) found`);
    }
    if (/(?<!!)\[\[\s*[^\]\s][^\]]*\]\]/.test(noCode)) {
      fail(`[${slug}] Unrendered Obsidian wikilink ([[...]]) found`);
    }
    if (/==[^=<>\n]+==/.test(noCode)) {
      fail(`[${slug}] Unrendered Obsidian highlight (==...==) found`);
    }
    if (/<blockquote>\s*<(?:p|h[1-6])[^>]*>\s*\[![a-zA-Z0-9_-]+\]/.test(noCode)) {
      fail(`[${slug}] Unrendered Obsidian callout blockquote found`);
    }
    if (/\[!(note|info|information|summary|facts|list|tip|hint|practice|question|faq|example|definition|important|warning|caution|danger)[+-]?\]/i.test(noCode)) {
      fail(`[${slug}] Stray unrendered [!callout] marker found`);
    }

    // 3. Verify all /archive-attachments/ img src & a href exist in dist/
    for (const m of bodyHtml.matchAll(/(?:src|href)="(\/archive-attachments\/[^"]+)"/g)) {
      const rawUrl = m[1];
      const decodedUrl = decodeURIComponent(rawUrl);
      const diskPath = path.join(DIST, decodedUrl.replace(/^\/+/, ''));
      if (!fs.existsSync(diskPath)) {
        fail(`[${slug}] Broken attachment reference: ${rawUrl} -> ${diskPath}`);
      } else if (m[0].startsWith('src=')) {
        totalImagesChecked++;
      } else {
        totalFilesChecked++;
      }
    }

    // 3b. Verify Sources & Referenced Chapters provenance ledger renders
    if (html.includes('class="note-sources"')) {
      totalProvenance++;
    } else {
      fail(`[${slug}] Missing Sources & Referenced Chapters provenance section (.note-sources)`);
    }

    // 4. Specific edge-case assertions
    if (slug === 'econ-foundations-probability') {
      if (!bodyHtml.includes('id="r4ds"')) {
        fail(`[${slug}] Heading #r4ds missing (math block likely swallowed rest of doc!)`);
      }
      if (!bodyHtml.includes('class="katex-display"')) {
        fail(`[${slug}] Expected katex-display equation block missing`);
      }
    }
    if (slug === 'dsa-java-oop-lists') {
      const marks = (bodyHtml.match(/class="obsidian-mark"/g) || []).length;
      if (marks < 4) {
        fail(`[${slug}] Expected >= 4 <mark class="obsidian-mark"> elements, found ${marks}`);
      }
    }
    if (slug === 'data-100-pandas-eda-regex') {
      if (!bodyHtml.includes('class="obsidian-file-embed"') || !bodyHtml.includes('elections.csv')) {
        fail(`[${slug}] Expected downloadable elections.csv file embed missing`);
      }
    }
    if (slug === 'data-100-classification-unsupervised') {
      if (!bodyHtml.includes('Pasted%20image%2020251119144409.webp')) {
        fail(`[${slug}] Expected double-pipe embed Pasted image 20251119144409.webp missing`);
      }
      if (bodyHtml.includes('alt="600"')) {
        fail(`[${slug}] Double-pipe width segment "600" leaked into alt text`);
      }
    }
    if (slug === 'others-반도체-산업-동향의-이해') {
      const targetAnchor = '반도체-산업의-구성';
      const encodedAnchor = encodeURIComponent(targetAnchor);
      if (!bodyHtml.includes(`href="#${targetAnchor}"`) && !bodyHtml.includes(`href="#${encodedAnchor}"`)) {
        fail(`[${slug}] Wikilink #${targetAnchor} missing`);
      }
      if (!bodyHtml.includes(`id="${targetAnchor}"`)) {
        fail(`[${slug}] Target heading id="${targetAnchor}" missing`);
      }
    }
    if (slug === 'dsa-hashing-tries' && !bodyHtml.includes('image-4.webp')) {
      fail(`[${slug}] Vault-path embed image-4.webp missing`);
    }
    if (slug === 'data-science-machine-learning-ml-fundamentals') {
      for (const n of [1, 2, 3]) {
        if (!bodyHtml.includes(`image-${n}.webp`)) {
          fail(`[${slug}] Vault-path embed image-${n}.webp missing`);
        }
      }
    }
    if (slug === 'econ-regression-ovb-ftests') {
      if (bodyHtml.includes('is it reasonable to think')) {
        const insideKatex = /class="katex"[\s\S]{0,400}is it reasonable/.test(bodyHtml);
        if (insideKatex) {
          fail(`[${slug}] Currency $50,000 collided into KaTeX math`);
        }
      }
    }
  }

  // KaTeX renames CSS classes between versions; markup and stylesheet must come from the same one.
  const astroDir = path.join(DIST, '_astro');
  const katexCss = fs
    .readdirSync(astroDir)
    .filter((f) => f.endsWith('.css'))
    .map((f) => fs.readFileSync(path.join(astroDir, f), 'utf8'))
    .join('\n');
  const usedSizing = new Set();
  for (const slug of slugs) {
    const pagePath = findArchivePage(slug);
    if (!pagePath) continue;
    const html = fs.readFileSync(pagePath, 'utf8');
    for (const m of html.matchAll(/class="((?:katex-)?sizing) reset-size/g)) usedSizing.add(m[1]);
  }
  for (const cls of usedSizing) {
    if (!katexCss.includes(`.${cls}.`)) {
      fail(`KaTeX version mismatch: notes use class "${cls}" but no stylesheet defines it`);
    }
  }

  // Verify /archive/ renders Data & Society category pill
  const archiveIndexHtml = fs.readFileSync(path.join(DIST, 'archive', 'index.html'), 'utf8');
  if (!archiveIndexHtml.includes('data-archive-cat="data-society"')) {
    fail('dist/archive/index.html missing Data & Society category filter pill');
  }

  console.log(`Archive pages checked: ${slugs.length}`);
  console.log(`Provenance ledgers:    ${totalProvenance}/${slugs.length}`);
  console.log(`Images verified:       ${totalImagesChecked}`);
  console.log(`File embeds verified:  ${totalFilesChecked}`);
  console.log(`Callouts rendered:     ${totalCallouts}`);
  console.log(`KaTeX nodes rendered:  ${totalKatex}`);
}

function checkFeed() {
  const feedPath = path.join(DIST, 'feed.xml');
  if (!fs.existsSync(feedPath)) return;
  const xml = fs.readFileSync(feedPath, 'utf8');
  const itemCount = (xml.match(/<item>/g) || []).length;
  if (itemCount < 1) {
    fail(`feed.xml expected >= 1 curated essay item, found ${itemCount}`);
  }
  console.log(`RSS feed items:        ${itemCount}`);
}

function checkSearchIndex(expectedArchiveCount) {
  const idxPath = path.join(DIST, 'search-index.json');
  if (!fs.existsSync(idxPath)) return;
  const raw = fs.readFileSync(idxPath, 'utf8');
  const data = JSON.parse(raw);
  const byType = { project: 0, article: 0, archive: 0 };
  for (const item of data) {
    if (item.type in byType) byType[item.type]++;
  }
  if (byType.project !== 6) fail(`search-index.json expected 6 projects, found ${byType.project}`);
  if (byType.archive !== expectedArchiveCount) {
    fail(`search-index.json expected ${expectedArchiveCount} archive notes, found ${byType.archive}`);
  }
  console.log(
    `Search index entries:  ${data.length} (projects=${byType.project}, articles=${byType.article}, archive=${byType.archive}, ${(raw.length / 1024).toFixed(1)} KB)`,
  );
}

function main() {
  checkCoreFiles();
  const slugs = readLegacySlugs();
  checkArchivePages(slugs);
  checkFeed();
  checkSearchIndex(slugs.length);

  if (warnings.length) {
    console.warn('\nWarnings:');
    for (const w of warnings) console.warn('  ⚠', w);
  }

  if (errors.length) {
    console.error('\nVerification FAILED with', errors.length, 'error(s):');
    for (const e of errors) console.error('  ✗', e);
    process.exit(1);
  }

  console.log('\n✓ All Phase 4 archive verifications PASSED.');
}

main();
