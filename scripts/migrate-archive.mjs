#!/usr/bin/env node
/**
 * One-shot migration script for Phase 4:
 * Converts legacy posts/ + _legacy_data/writings.js + _legacy_data/title-overrides.json
 * into Astro 7 Content Layer (src/content/archive/*.md) and
 * scoped static attachments (public/archive-attachments/<dir-slug>/*).
 *
 * Safe to re-run (idempotent). Does NOT delete posts/ or _legacy_data/.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const WRITINGS_JS = path.join(ROOT, '_legacy_data', 'writings.js');
const OVERRIDES_JSON = path.join(ROOT, '_legacy_data', 'title-overrides.json');
const POSTS_DIR = path.join(ROOT, 'posts');
const OUT_CONTENT_DIR = path.join(ROOT, 'src', 'content', 'archive');
const OUT_ATTACH_DIR = path.join(ROOT, 'public', 'archive-attachments');

// ASCII-safe filenames for non-ASCII legacy slugs (routes still use legacySlug!)
const FILENAME_OVERRIDES = {
  'others-반도체-산업-동향의-이해': 'others-semiconductor-industry',
};

const VALID_CATEGORIES = new Set([
  'econometrics',
  'r-programming',
  'data-structures-algorithms',
  'ml-ds',
  'data-engineering',
  'others',
]);

function loadWritings() {
  const code = fs.readFileSync(WRITINGS_JS, 'utf8');
  const out = {};
  new Function('out', `${code}\nout.writings = writings; out.categories = writingCategories;`)(out);
  const overrides = JSON.parse(fs.readFileSync(OVERRIDES_JSON, 'utf8'));
  return {
    writings: out.writings.map((w) => {
      const nfcSlug = w.slug.normalize('NFC');
      const rawTitle = overrides[w.slug] ?? overrides[nfcSlug] ?? w.title;
      return { ...w, slug: nfcSlug, title: cleanTitle(rawTitle) };
    }),
    categories: out.categories,
  };
}

function cleanTitle(title) {
  const trimmed = String(title ?? '').trim();
  // Strip wrapping single backticks like `tidyverse` -> tidyverse
  if (trimmed.startsWith('`') && trimmed.endsWith('`') && trimmed.indexOf('`', 1) === trimmed.length - 1) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function toAttachmentDirSlug(relDir) {
  return relDir
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function detectLanguage(title, body) {
  const sample = `${title}\n${body}`.replace(/```[\s\S]*?```/g, '');
  const hangul = (sample.match(/[\uAC00-\uD7AF\u3130-\u318F]/g) || []).length;
  const nonWs = sample.replace(/\s+/g, '').length || 1;
  return hangul / nonWs > 0.15 ? 'ko' : 'en';
}

function walkFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else if (entry.name !== '.DS_Store') {
      results.push(full);
    }
  }
  return results;
}

function escapeCurrencyDollarsInSegment(seg) {
  // Pattern 1: $ followed by number + currency unit/suffix (e.g. $1 million, $639 per, $0.20/gallon, $100k)
  let out = seg.replace(
    /(?<!\\)\$(?=\d[\d,]*(?:\.\d+)?(?:\s*(?:million|billion|trillion|thousand|k\b|per\s|\/[a-zA-Z]+)))/gi,
    '\\$',
  );
  // Pattern 2: $ followed by comma-formatted currency (e.g. $50,000, $2,610) NOT immediately followed by math ops
  out = out.replace(
    /(?<!\\)\$(?=\d{1,3}(?:,\d{3})+(?:\.\d+)?(?!\s*(?:\\|[=+\-*^_<>])))/g,
    '\\$',
  );
  return out;
}

function replaceMathDaggers(tex) {
  return tex
    .replace(/\^\{\*✝\}/g, '^{*\\dagger}')
    .replace(/\^\{✝\}/g, '^{\\dagger}')
    .replace(/\^✝/g, '^\\dagger');
}

function processNormalLine(line) {
  // Preserve inline code (`...`) and inline double-dollar (`$$...$$`) while transforming prose & inline math
  let out = '';
  let i = 0;

  while (i < line.length) {
    // Inline code span
    if (line[i] === '`') {
      let tickLen = 0;
      while (line[i + tickLen] === '`') tickLen++;
      const delim = '`'.repeat(tickLen);
      const end = line.indexOf(delim, i + tickLen);
      if (end !== -1) {
        out += line.slice(i, end + tickLen);
        i = end + tickLen;
        continue;
      }
      out += delim;
      i += tickLen;
      continue;
    }

    // Inline double-dollar math (when embedded inside a sentence)
    if (line[i] === '$' && line[i + 1] === '$' && line[i - 1] !== '\\') {
      const end = line.indexOf('$$', i + 2);
      if (end !== -1) {
        out += '$$' + replaceMathDaggers(line.slice(i + 2, end)) + '$$';
        i = end + 2;
        continue;
      }
    }

    // Check next inline code or $$ boundary
    const nextTick = line.indexOf('`', i);
    const nextDD = line.indexOf('$$', i);
    let end = line.length;
    if (nextTick !== -1 && nextTick < end) end = nextTick;
    if (nextDD !== -1 && nextDD < end) end = nextDD;

    let seg = line.slice(i, end);
    // Replace Unicode dagger inside inline math spans first
    seg = seg.replace(/(?<!\\)\$([^$\n]+?)(?<!\\)\$/g, (full, inner) => {
      if (inner.includes('✝')) {
        return '$' + replaceMathDaggers(inner) + '$';
      }
      return full;
    });
    // Escape unambiguous currency $ tokens
    seg = escapeCurrencyDollarsInSegment(seg);
    out += seg;
    i = end;
  }

  return out;
}

function normalizeMarkdownBody(raw) {
  // Normalize CRLF -> LF and strip leading frontmatter (e.g. CS 61B/week 1.md empty ---\n\n---)
  let text = raw.replace(/\r\n/g, '\n').replace(/^\uFEFF/, '');
  text = text.replace(/^---\n[\s\S]*?\n---\n?/, '');

  const lines = text.split('\n');
  const outLines = [];

  let inFence = false;
  let fenceChar = '';
  let fenceLen = 0;
  let inDisplayMath = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Check code fence boundaries (supports blockquote-prefixed fences like "> ```sql")
    const fenceMatch = line.match(/^(\s*(?:>\s*)*)(`{3,}|~{3,})([^\n]*)$/);
    if (!inDisplayMath && fenceMatch) {
      const [, prefix, ticks, info] = fenceMatch;
      if (!inFence) {
        inFence = true;
        fenceChar = ticks[0];
        fenceLen = ticks.length;
        const normalizedInfo = info.replace(/^\s*(\S+)/, (m, lang) => m.replace(lang, lang.toLowerCase()));
        outLines.push(`${prefix}${ticks}${normalizedInfo}`);
        continue;
      }
      if (ticks[0] === fenceChar && ticks.length >= fenceLen && info.trim() === '') {
        inFence = false;
        fenceChar = '';
        fenceLen = 0;
        outLines.push(line);
        continue;
      }
    }

    if (inFence) {
      outLines.push(line);
      continue;
    }

    // Prevent "> ---" directly after non-empty blockquote text from becoming a setext <h2> heading
    if (!inDisplayMath && /^(\s*>+)\s*-{3,}\s*$/.test(line) && outLines.length > 0) {
      const prev = outLines[outLines.length - 1];
      const prefix = line.match(/^(\s*>+)/)[1];
      if (/^\s*>+\s*\S/.test(prev) && !/^\s*>+\s*[-*_]{3,}\s*$/.test(prev)) {
        outLines.push(prefix);
      }
    }

    // Handle standalone $$ delimiter line (with optional blockquote prefix)
    if (/^\s*(?:>\s*)*\$\$\s*$/.test(line)) {
      inDisplayMath = !inDisplayMath;
      outLines.push(line);
      continue;
    }

    // Inside multiline display math block
    if (inDisplayMath) {
      const closeMatch = line.match(/^(\s*(?:>\s*)*)(.+?)\$\$\s*$/);
      if (closeMatch && !closeMatch[2].includes('$$')) {
        const [, prefix, expr] = closeMatch;
        outLines.push(`${prefix}${replaceMathDaggers(expr)}`);
        outLines.push(`${prefix}$$`);
        inDisplayMath = false;
        continue;
      }
      outLines.push(replaceMathDaggers(line));
      continue;
    }

    // Opening multiline display math where text follows $$ on the same line (e.g. $$\begin{align})
    const openMultiMatch = line.match(/^(\s*(?:>\s*)*)\$\$(.+)$/);
    if (openMultiMatch && !openMultiMatch[2].includes('$$')) {
      const [, prefix, expr] = openMultiMatch;
      outLines.push(`${prefix}$$`);
      outLines.push(`${prefix}${replaceMathDaggers(expr)}`);
      inDisplayMath = true;
      continue;
    }

    // Standalone single-line $$...$$ -> expand to multiline display math block
    const singleDisplayMatch = line.match(/^(\s*(?:>\s*)*)\$\$(.+?)\$\$\s*$/);
    if (singleDisplayMatch && !singleDisplayMatch[2].includes('$$')) {
      const [, prefix, expr] = singleDisplayMatch;
      outLines.push(`${prefix}$$`);
      outLines.push(`${prefix}${replaceMathDaggers(expr.trim())}`);
      outLines.push(`${prefix}$$`);
      continue;
    }

    outLines.push(processNormalLine(line));
  }

  return outLines.join('\n').trimStart();
}

function resolveAndCollectEmbeds(body, sourceNoteDir, attachmentDirSlug, copiedSet) {
  const noCode = body.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]+`/g, '');
  const attachDirCandidates = [
    path.join(sourceNoteDir, 'attachments'),
    path.join(sourceNoteDir, 'Attachments'),
    sourceNoteDir,
  ];

  let embedCount = 0;
  for (const match of noCode.matchAll(/!\[\[([^\]]+)\]\]/g)) {
    const inner = match[1];
    const rawTarget = inner.split('|')[0].split('#')[0].trim();
    const baseName = path.basename(rawTarget);

    let resolvedSrc = null;
    for (const dir of attachDirCandidates) {
      const candidate = path.join(dir, baseName);
      if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
        resolvedSrc = candidate;
        break;
      }
    }

    if (!resolvedSrc) {
      throw new Error(`Unresolved embed "${inner}" (basename: "${baseName}") in "${sourceNoteDir}"`);
    }

    embedCount++;
    const destDir = path.join(OUT_ATTACH_DIR, attachmentDirSlug);
    const destFile = path.join(destDir, baseName);
    const copyKey = `${attachmentDirSlug}/${baseName}`;

    if (!copiedSet.has(copyKey)) {
      fs.mkdirSync(destDir, { recursive: true });
      fs.copyFileSync(resolvedSrc, destFile);
      copiedSet.add(copyKey);
    }
  }

  return embedCount;
}

function main() {
  const { writings } = loadWritings();
  console.log(`Migrating ${writings.length} legacy archive notes...`);

  // Clean output directories for deterministic, idempotent output
  fs.mkdirSync(OUT_CONTENT_DIR, { recursive: true });
  for (const entry of fs.readdirSync(OUT_CONTENT_DIR)) {
    if (entry.endsWith('.md') || entry.endsWith('.mdx')) {
      fs.rmSync(path.join(OUT_CONTENT_DIR, entry), { force: true });
    }
  }
  fs.rmSync(OUT_ATTACH_DIR, { recursive: true, force: true });
  fs.mkdirSync(OUT_ATTACH_DIR, { recursive: true });

  const allAttachmentFiles = walkFiles(POSTS_DIR).filter((f) => !f.endsWith('.md'));
  const copiedSet = new Set();
  let totalEmbeds = 0;

  for (const w of writings) {
    if (!VALID_CATEGORIES.has(w.category)) {
      throw new Error(`Invalid category "${w.category}" for slug "${w.slug}"`);
    }

    const absSrc = path.join(ROOT, w.file);
    if (!fs.existsSync(absSrc)) {
      throw new Error(`Missing source markdown file: ${w.file}`);
    }

    const raw = fs.readFileSync(absSrc, 'utf8');
    const sourceNoteDir = path.dirname(absSrc);
    const relCourseDir = path.relative(POSTS_DIR, sourceNoteDir).replace(/\\/g, '/');
    const attachmentDirSlug = toAttachmentDirSlug(relCourseDir);
    const sourceCourse = relCourseDir.replace(/\//g, ' / ');

    const normalizedBody = normalizeMarkdownBody(raw);
    const lang = detectLanguage(w.title, normalizedBody);
    const embedCount = resolveAndCollectEmbeds(normalizedBody, sourceNoteDir, attachmentDirSlug, copiedSet);
    totalEmbeds += embedCount;

    const fileBase = FILENAME_OVERRIDES[w.slug] ?? w.slug;
    const outPath = path.join(OUT_CONTENT_DIR, `${fileBase}.md`);

    const frontmatterLines = [
      '---',
      `title: ${JSON.stringify(w.title)}`,
      ...(w.summary && w.summary.trim() ? [`summary: ${JSON.stringify(w.summary.trim())}`] : []),
      `date: ${JSON.stringify(w.date)}`,
      `category: ${JSON.stringify(w.category)}`,
      `legacySlug: ${JSON.stringify(w.slug)}`,
      `attachmentDir: ${JSON.stringify(attachmentDirSlug)}`,
      `sourceCourse: ${JSON.stringify(sourceCourse)}`,
      `lang: ${JSON.stringify(lang)}`,
      '---',
      '',
    ];

    fs.writeFileSync(outPath, `${frontmatterLines.join('\n')}${normalizedBody}\n`, 'utf8');
  }

  const skippedOrphans = allAttachmentFiles.length - copiedSet.size;
  console.log(`Notes written:       ${writings.length}`);
  console.log(`Total embeds seen:   ${totalEmbeds}`);
  console.log(`Attachments copied:  ${copiedSet.size}`);
  console.log(`Orphans skipped:     ${skippedOrphans}`);
  console.log('Migration complete.');
}

main();
