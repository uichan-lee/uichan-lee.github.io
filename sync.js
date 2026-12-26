#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const os = require('os');
const { build } = require('./build');

// ─── Configuration ──────────────────────────────────────────────────────────

const VAULT_ROOT = path.join(
  os.homedir(),
  "Library/Mobile Documents/iCloud~md~obsidian/Documents/Main Vault"
);

const TOPICS = [
  // ── UC Berkeley Courses ──
  {
    name: 'ENVECON C118',
    sourceDir: path.join(VAULT_ROOT, 'UC Berkeley', 'Spring 2026', 'ENVECON C118', 'Notes'),
    targetDir: 'ENVECON C118',
    category: 'econometrics',
    label: 'Econometrics',
    year: 2026,
  },
  {
    name: 'STAT 33B',
    sourceDir: path.join(VAULT_ROOT, 'UC Berkeley', 'Spring 2026', 'STAT 33B', 'Notes'),
    targetDir: 'STAT 33B',
    category: 'r-programming',
    label: 'R Programming',
    year: 2026,
  },
  {
    name: 'CS 61B',
    sourceDir: path.join(VAULT_ROOT, 'UC Berkeley', 'Fall 2025', 'Courses', 'CS 61B', 'Notes'),
    targetDir: 'CS 61B',
    category: 'data-structures-algorithms',
    label: 'Data Structures/Algorithms',
    include: /^week\s+\d+\.md$/i,
    weekDates: {
      semesterStart: '2025-09-01',
    },
  },
  {
    name: 'DATA 100',
    sourceDir: path.join(VAULT_ROOT, 'UC Berkeley', 'Fall 2025', 'Courses', 'DATA 100', 'Notes'),
    targetDir: 'DATA 100',
    category: 'ml-ds',
    label: 'Data Science',
    include: /^week\s+\d+\.md$/i,
    weekDates: {
      semesterStart: '2025-09-01',
    },
  },
  // Fall 2026 publication imports require an explicit content review.
  {
    name: 'DATA 144',
    sourceDir: path.join(VAULT_ROOT, 'UC Berkeley', 'Fall 2026', 'DATA 144', 'Notes'),
    targetDir: 'DATA 144',
    category: 'ml-ds',
    label: 'Data Science',
    notes: {
      'DATA 144 Introduction.md': '2026-09-02',
      'DATA 144 Week 2.md': '2026-09-02',
      'DATA 144 Week 3.md': '2026-09-09',
      'DATA 144 Week 4.md': '2026-09-16',
      'DATA 144 Week 6.md': '2026-09-30',
      'DATA 144 Week 7.md': '2026-10-07',
    },
  },
  {
    name: 'DATA C101',
    sourceDir: path.join(VAULT_ROOT, 'UC Berkeley', 'Fall 2026', 'DATA C101', 'Notes'),
    targetDir: 'DATA C101',
    category: 'data-engineering',
    label: 'Data Engineering',
    notes: {
      'DATA C101 Week 1.md': '2026-08-27',
      'DATA C101 Week 2.md': '2026-09-08',
      'DATA C101 Week 3.md': '2026-09-08',
      'DATA C101 Week 4.md': '2026-09-15',
      'DATA C101 Week 5.md': '2026-09-22',
      'DATA C101 Week 6.md': '2026-09-29',
      'DATA C101 Week 7.md': '2026-10-06',
    },
  },
  // ── Others (miscellaneous topics; add new entries here with category: 'others') ──
  {
    name: '반도체',
    sourceDir: path.join(VAULT_ROOT, '반도체'),
    targetDir: 'Others',
    category: 'others',
    label: 'Others',
  },
  // ── Data Science ──
  {
    name: 'Machine Learning',
    sourceDir: path.join(VAULT_ROOT, 'Data Science', 'Machine Learning'),
    targetDir: 'Data Science/Machine Learning',
    category: 'ml-ds',
    label: 'Data Science',
  },
  {
    name: 'Deep Learning',
    sourceDir: path.join(VAULT_ROOT, 'Data Science', 'Deep Learning'),
    targetDir: 'Data Science/Deep Learning',
    category: 'ml-ds',
    label: 'Data Science',
  },
];

// Old slug → new slug, so manual title/summary edits survive folder moves.
const SLUG_ALIASES = {
  'data-science-machine-learning-ml-fundamentals': 'ml-ds-ml-fundamentals',
  'data-science-machine-learning-ensemble-regression': 'ml-ds-ensemble-regression',
  'data-science-deep-learning-introduction-to-deep-learning-and-neural-networks':
    'ml-ds-deep-learning-introduction-to-deep-learning-and-neural-networks',
};

const POSTS_DIR = path.join(__dirname, 'posts');
const WRITINGS_JS = path.join(__dirname, 'js', 'writings.js');

// ─── Helpers ────────────────────────────────────────────────────────────────

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function copyDirSync(src, dest) {
  if (!fs.existsSync(src)) return;
  ensureDir(dest);
  for (const entry of fs.readdirSync(src)) {
    if (entry === '.DS_Store') continue;
    const s = path.join(src, entry);
    const d = path.join(dest, entry);
    const stat = fs.statSync(s);
    if (stat.isDirectory()) {
      copyDirSync(s, d);
    } else {
      fs.copyFileSync(s, d);
    }
  }
}

function copyReferencedAttachments(content, sourceDir, destDir) {
  for (const match of content.matchAll(/!\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g)) {
    const name = path.basename(match[1]);
    if (!/\.(?:png|jpe?g|gif|webp|svg|avif)$/i.test(name)) continue;
    const candidates = [
      path.join(sourceDir, 'attachments', name),
      path.join(VAULT_ROOT, 'attachments', name),
    ];
    const source = candidates.find(file => fs.existsSync(file));
    const dest = path.join(destDir, name);
    if (source) {
      ensureDir(destDir);
      fs.copyFileSync(source, dest);
    } else if (!fs.existsSync(dest)) {
      throw new Error(`Missing publication image: ${name} (${sourceDir})`);
    }
  }
}

function parseDateFromFilename(filename, courseName, year) {
  if (!year) return null;
  const base = path.basename(filename, '.md');
  const suffix = base.replace(courseName, '').trim();
  const m = suffix.match(/^(\d{1,2})\.(\d{1,2})$/);
  if (m) {
    const month = m[1].padStart(2, '0');
    const day = m[2].padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  return null;
}

function parseWeekNumber(filename) {
  const base = path.basename(filename, '.md');
  const m = base.match(/^week\s+(\d+)$/i);
  return m ? parseInt(m[1], 10) : null;
}

function addDays(date, days) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

function formatDate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function weekdayOffsetsForCount(count) {
  if (count <= 1) return [0];
  if (count === 2) return [1, 3];
  if (count === 3) return [0, 2, 4];
  return [0, 1, 2, 3, 4].slice(0, count);
}

function assignConfiguredDates(posts, config, existingWritings) {
  if (!config.weekDates) return;

  const semesterStart = new Date(config.weekDates.semesterStart + 'T00:00:00');
  const byWeek = new Map();

  posts.forEach(function (post) {
    const week = parseWeekNumber(path.basename(post.file));
    if (week == null) return;
    if (!byWeek.has(week)) byWeek.set(week, []);
    byWeek.get(week).push(post);
  });

  Array.from(byWeek.keys()).sort(function (a, b) { return a - b; }).forEach(function (week) {
    const weekPosts = byWeek.get(week).slice().sort(function (a, b) {
      return a.file.localeCompare(b.file);
    });
    const offsets = weekdayOffsetsForCount(weekPosts.length);
    const monday = addDays(semesterStart, (week - 1) * 7);
    weekPosts.forEach(function (post, index) {
      const existing = getExistingEntry(existingWritings, post.slug);
      if (existing && existing.date) return;
      const dayOffset = offsets[Math.min(index, offsets.length - 1)];
      post.date = formatDate(addDays(monday, dayOffset));
    });
  });
}

function stripLatexFromTitle(text) {
  return text
    .replace(/\$\$([\s\S]*?)\$\$/g, '$1')
    .replace(/\$([^$]*)\$/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTitle(content) {
  const lines = content.split('\n');
  const h1s = [];
  let inFence = false;
  for (const line of lines) {
    if (/^```/.test(line.trim())) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const m = line.match(/^#\s+(.+)/);
    if (m) {
      let text = stripLatexFromTitle(m[1].trim());
      if (text && !/^(lecture(\s+notes?)?|discussion)$/i.test(text)) h1s.push(text);
    }
  }
  if (h1s.length > 0) return h1s.join(' | ');
  inFence = false;
  for (const line of lines) {
    if (/^```/.test(line.trim())) { inFence = !inFence; continue; }
    if (inFence) continue;
    const m = line.match(/^#{2,3}\s+(.+)/);
    if (m) {
      let title = stripLatexFromTitle(m[1].trim());
      if (title && title.toLowerCase() !== 'lecture') return title;
    }
  }
  return null;
}

function extractSummary(content) {
  const lines = content.split('\n');
  let pastFirstHeading = false;
  for (const line of lines) {
    if (/^#{1,6}\s/.test(line)) { pastFirstHeading = true; continue; }
    if (!pastFirstHeading) continue;
    const trimmed = line.trim();
    if (!trimmed) continue;
    if (/^[>|\-\*\|`#!$=\[]/.test(trimmed)) continue;
    if (/^---/.test(trimmed)) continue;
    let text = trimmed
      .replace(/\$\$[\s\S]*?\$\$/g, '')
      .replace(/\$[^$]+\$/g, '')
      .replace(/!\[\[[^\]]*\]\]/g, '')
      .replace(/\[\[([^\]|]*?)(?:\|([^\]]*))?\]\]/g, (_, t, a) => a || t)
      .replace(/[*_~`]/g, '')
      .replace(/<[^>]+>/g, '')
      .trim();
    if (text.length > 20) {
      return text.length > 150 ? text.slice(0, 147) + '...' : text;
    }
  }
  return '';
}

function slugify(str) {
  return str
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '');
}

function isExamNote(filename) {
  const name = path.basename(filename, '.md').replace(/[_-]+/g, ' ');
  return /\b(?:exam|midterm\d*|final\s+(?:exam|review|prep|summary|study\s+guide)|cheat\s*sheet)\b|시험|중간고사|기말고사/i.test(name) || /^final$/i.test(name);
}

function shouldIncludeFile(filename, config) {
  if (!filename.endsWith('.md') || isExamNote(filename)) return false;
  if (config.notes && !Object.hasOwn(config.notes, filename)) return false;
  if (config.numberedFiles && !/^\d+[-_]/.test(filename)) return false;
  if (!config.include) return true;
  return config.include.test(filename);
}

/**
 * Parse the existing writings.js to preserve manual edits to title/summary and the original publication date.
 * Returns a Map<slug, { title, summary, date }>.
 */
function loadExistingWritings() {
  if (!fs.existsSync(WRITINGS_JS)) return new Map();
  try {
    const code = fs.readFileSync(WRITINGS_JS, 'utf-8');
    const match = code.match(/const writings\s*=\s*(\[[\s\S]*?\]);\s*$/m);
    if (!match) return new Map();
    const arr = JSON.parse(match[1]);
    const map = new Map();
    for (const entry of arr) {
      if (entry && entry.slug) {
        map.set(entry.slug, { title: entry.title, summary: entry.summary, date: entry.date });
      }
    }
    return map;
  } catch (e) {
    console.warn(`  warning: could not parse existing writings.js (${e.message}); manual edits may be lost`);
    return new Map();
  }
}

function getExistingEntry(existingWritings, slug) {
  if (existingWritings.has(slug)) return existingWritings.get(slug);
  const legacySlug = SLUG_ALIASES[slug];
  if (legacySlug && existingWritings.has(legacySlug)) {
    return existingWritings.get(legacySlug);
  }
  return undefined;
}

function getTitleOverride(titleOverrides, slug) {
  if (titleOverrides[slug]) return titleOverrides[slug];
  const legacySlug = SLUG_ALIASES[slug];
  if (legacySlug && titleOverrides[legacySlug]) return titleOverrides[legacySlug];
  return undefined;
}

// ─── Main ───────────────────────────────────────────────────────────────────

function sync() {
  const allPosts = [];

  const overridesPath = path.join(__dirname, 'title-overrides.json');
  const titleOverrides = fs.existsSync(overridesPath)
    ? JSON.parse(fs.readFileSync(overridesPath, 'utf-8'))
    : {};

  const existingWritings = loadExistingWritings();
  let preservedCount = 0;

  for (const config of TOPICS) {
    const sourceDir = config.sourceDir;
    const coursePosts = [];
    const sourceAvailable = fs.existsSync(sourceDir);
    const destCourse = path.join(POSTS_DIR, config.targetDir);
    ensureDir(destCourse);

    // posts/ is the editable publication copy; import only new notes.
    if (sourceAvailable) {
      const sourceFiles = fs.readdirSync(sourceDir).filter(function (f) {
        return shouldIncludeFile(f, config);
      });
      for (const filename of sourceFiles) {
        const dest = path.join(destCourse, filename);
        if (!fs.existsSync(dest)) fs.copyFileSync(path.join(sourceDir, filename), dest);
      }
    } else {
      console.log(`  ${config.name}: vault unavailable; keeping publication copies`);
    }

    // Remove publication copies of exam notes, never the vault originals.
    for (const filename of fs.readdirSync(destCourse)) {
      if (filename.endsWith('.md') && isExamNote(filename)) {
        fs.unlinkSync(path.join(destCourse, filename));
        console.log(`  excluded exam note: ${config.targetDir}/${filename}`);
      }
    }

    // Merge attachments without deleting files used by publication copies.
    const attSrc = config.attachmentsDir || path.join(sourceDir, 'attachments');
    const attDest = path.join(destCourse, 'attachments');
    if (!config.notes && fs.existsSync(attSrc)) {
      copyDirSync(attSrc, attDest);
      const count = fs.readdirSync(attDest).length;
      console.log(`  ${config.targetDir}/attachments: ${count} files`);
    }

    // Collect metadata from the edited publication copies.
    const mdFiles = fs.readdirSync(destCourse).filter(function (f) {
      return shouldIncludeFile(f, config);
    });
    for (const mdFile of mdFiles) {
      const src = path.join(sourceDir, mdFile);
      const dest = path.join(destCourse, mdFile);
      const content = fs.readFileSync(dest, 'utf-8');
      if (config.notes) copyReferencedAttachments(content, sourceDir, attDest);
      const base = path.basename(mdFile, '.md');
      const slug = slugify(`${config.targetDir} ${base}`);
      const existing = getExistingEntry(existingWritings, slug);

      let date = (existing && existing.date) || (config.notes && config.notes[mdFile]) || parseDateFromFilename(mdFile, config.name, config.year);
      if (!date) {
        const stat = fs.statSync(fs.existsSync(src) ? src : dest);
        const d = stat.mtime;
        date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      }

      let title;
      if (config.numberedFiles) {
        const numMatch = base.match(/^(\d+)[-_](.+)$/);
        if (numMatch) {
          const num = numMatch[1];
          const rest = numMatch[2].replace(/[-_]/g, ' ');
          title = `${num}. ${extractTitle(content) || rest}`;
        } else {
          title = extractTitle(content) || base;
        }
      } else {
        title = extractTitle(content) || base;
      }
      const autoSummary = extractSummary(content);
      const filePath = `posts/${config.targetDir}/${mdFile}`;

      // Priority for title:
      //   1. title-overrides.json (most explicit)
      //   2. existing writings.js (preserves manual edits)
      //   3. auto-extracted from markdown
      // Priority for summary:
      //   1. existing writings.js (preserves manual edits)
      //   2. auto-extracted from markdown
      let finalTitle;
      const titleOverride = getTitleOverride(titleOverrides, slug);
      if (titleOverride) {
        finalTitle = titleOverride;
      } else if (existing && existing.title) {
        finalTitle = existing.title;
        if (existing.title !== title) preservedCount++;
      } else {
        finalTitle = title;
      }

      let finalSummary;
      if (existing && existing.summary !== undefined) {
        finalSummary = existing.summary;
        if (existing.summary !== autoSummary) preservedCount++;
      } else {
        finalSummary = autoSummary;
      }

      coursePosts.push({
        slug,
        title: finalTitle,
        date,
        summary: finalSummary,
        file: filePath,
        category: config.category,
      });
    }
    assignConfiguredDates(coursePosts, config, existingWritings);
    allPosts.push.apply(allPosts, coursePosts);
    console.log(`  ${config.targetDir}: ${mdFiles.length} posts`);
  }

  if (allPosts.length === 0) {
    console.log('  skip sync: no publication copies or available source notes');
    return;
  }

  allPosts.sort((a, b) => a.date.localeCompare(b.date));

  // Build writingCategories
  const categories = {};
  for (const config of TOPICS) {
    categories[config.category] = config.label;
  }

  // Write writings.js
  const catJson = JSON.stringify(categories, null, 2);
  const postsJson = JSON.stringify(allPosts, null, 2);

  const output = `const writingCategories = ${catJson};\n\nconst writings = ${postsJson};\n`;
  fs.writeFileSync(WRITINGS_JS, output, 'utf-8');
  console.log(`\n  writings.js: ${allPosts.length} posts written`);
  if (preservedCount > 0) {
    console.log(`    (preserved ${preservedCount} manual edit${preservedCount === 1 ? '' : 's'} from existing writings.js)`);
  }

  // Everything downstream of the post list — the per-post pages, the search
  // index, sitemap.xml and feed.xml — is produced by build.js from the files
  // this function just wrote. build() carries its own empty-list guard, so a
  // run with the vault unavailable cannot clobber the published output.
  build();
}

console.log('Importing new vault notes and rebuilding publication copies...\n');
sync();
console.log('\nDone.');
